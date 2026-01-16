import express from 'express';
import {
  commentPost,
  createPost,
  deletePost,
  getAllPosts,
  likePost,
  updatePost,
} from '../controllers/postController.js';
import { verifyUser } from '../middleware/verifyUser.js';
import { uploadImage } from '../middleware/uploadImage.js';

const postRoutes = express.Router();

postRoutes.get('/get', getAllPosts);

postRoutes.use(verifyUser);
postRoutes.post('/create', uploadImage.single('image'), createPost);
postRoutes.put('/update/:postId', updatePost);
postRoutes.delete('/delete/:postId', deletePost);

// like
postRoutes.post('/like/:postId', likePost);
// comment
postRoutes.post('/comment/:postId', commentPost);

export default postRoutes;
