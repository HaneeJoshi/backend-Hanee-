import TransportModel from "../models/transport_model.js";
import StudentModel from "../models/student_model.js";

/**
 * Utility function to map a Mongoose post document
 * for the Flutter client, including 'likedByMe' status.
 */
const mapPostForFlutter = (post, userId) => {
    // Ensure post is a plain object
    const postObject = post.toObject ? post.toObject() : post;
    
    let likedByMe = false;
    if (userId) {
        // Check if the provided user is in the 'joinedBy' array
        likedByMe = post.joinedBy.some(id => id.toString() === userId.toString());
    }
    
    // Get the join count
    const joinCount = post.joinedBy.length;

    return {
        id: postObject._id,
        author: postObject.author,
        destination: postObject.destination,
        dateTime: postObject.dateTime,
        joinCount: joinCount,
        likedByMe: likedByMe,
    };
};


// --- Get all transport posts (NO AUTH) ---
export const getTransportPosts = async (req, res) => {
    try {
        // Get all posts, newest first, limit to 50
        const posts = await TransportModel.find()
            .sort({ dateTime: -1 })
            .limit(50);
            
        // Get the current user's ID from query param to calculate 'likedByMe'
        // e.g., /api/v1/transport/posts?userId=...
        const userId = req.query.userId; 

        // Map posts to the format Flutter expects
        const mappedPosts = posts.map(post => mapPostForFlutter(post, userId));

        res.status(200).send({
            success: true,
            message: "Posts fetched successfully",
            posts: mappedPosts,
        });

    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error fetching transport posts",
            error,
        });
    }
};


// --- Create a new transport post (NO AUTH) ---
export const createTransportPost = async (req, res) => {
    try {
        // userId must be provided in the request body
        const { destination, dateTime, userId } = req.body;

        if (!destination || !dateTime) {
            return res.status(400).send({ message: "Destination and dateTime are required" });
        }
        
        if (!userId) {
             return res.status(400).send({ success: false, message: "userId is required in the request body." });
        }

        // We need the student's name to display as the 'author'
        // This finds the Student profile based on the User ID
        const student = await StudentModel.findOne({ user: userId }).select('name');
        if (!student) {
             return res.status(404).send({ success: false, message: "Student profile not found for the given userId." });
        }

        const newPost = new TransportModel({
            destination,
            dateTime,
            author: student.name, // Author name for display
            createdBy: userId,    // User ID for reference
        });

        await newPost.save();
        
        // Map the new post back to the client
        const mappedPost = mapPostForFlutter(newPost, userId);

        res.status(201).send({
            success: true,
            message: "Transport post created successfully",
            post: mappedPost,
        });

    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error creating transport post",
            error,
        });
    }
};


// --- Join or leave a transport post (NO AUTH) ---
export const toggleJoinTransportPost = async (req, res) => {
    try {
        const postId = req.params.id;
        // userId must be provided in the request body
        const { userId } = req.body; 

        if (!userId) {
             return res.status(400).send({ success: false, message: "userId is required in the request body." });
        }

        const post = await TransportModel.findById(postId);
        if (!post) {
            return res.status(404).send({ success: false, message: "Post not found" });
        }

        let message = "";
        
        // Check if user is already in the 'joinedBy' array
        const userIndex = post.joinedBy.findIndex(id => id.toString() === userId.toString());

        if (userIndex > -1) {
            // User is in the array, so remove them (un-join)
            post.joinedBy.splice(userIndex, 1);
            message = "Left transport share";
        } else {
            // User is not in the array, so add them (join)
            post.joinedBy.push(userId);
            message = "Joined transport share";
        }

        await post.save();
        
        // Map the updated post back to the client
        const updatedPost = mapPostForFlutter(post, userId);

        res.status(200).send({
            success: true,
            message: message,
            post: updatedPost, // Send the updated post data
        });

    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error updating transport post",
            error,
        });
    }
};