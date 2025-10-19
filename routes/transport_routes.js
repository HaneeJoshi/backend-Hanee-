import express from "express";
// Middleware imports (verifyToken, permitRoles) are no longer needed
import { 
    getTransportPosts, 
    createTransportPost, 
    toggleJoinTransportPost 
} from "../controllers/transport_controller.js";

const router = express.Router();

// All routes are now public (NO AUTH)

// GET /api/v1/transport/posts
// Get all transport posts
// Client must send ?userId=... to see their "liked" status
router.route('/posts')
    .get(getTransportPosts);

// POST /api/v1/transport/post
// Create a new transport post
// Client must send { ..., userId: "..." } in the body
router.route('/post')
    .post(createTransportPost);

// PUT /api/v1/transport/post/:id/toggle-join
// Join or leave a specific post
// Client must send { userId: "..." } in the body
router.route('/post/:id/toggle-join')
    .put(toggleJoinTransportPost);


export default router;