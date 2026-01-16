import Like from '../models/likes.js';
import Post from '../models/postModel.js';
import Comment from '../models/comment.js';

const createPost = async (req, res) => {
  const { id } = req.user;
  const { title, description, interest } = req.body;
  try {
    if (!interest) {
      res.status(401).json({ message: 'interest is required' });
    }

    // image path from multer
    let imagePath = '';
    if (req.file) {
      imagePath = req.file.path;
    }

    const post = await Post.create({
      author: id,
      title,
      description,
      interest,
      image: imagePath,
    });

    const populated = await Post.findById(post._id).populate(
      'author',
      'name username avatar'
    );

    res.status(201).json({ message: 'post created', data: populated });
  } catch (error) {
    res.status(500).json({ message: 'internal server error'.error.message });
  }
};

const likePost = async (req, res) => {
  const { id } = req.user;
  const { postId } = req.params;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    const likedPost = await Like.findOne({ userId: id, postId });

    if (likedPost) {
      await Like.deleteOne({ _id: likedPost._id });

      post.likes = post.likes.filter((userId) => userId.toString() !== id);
      await post.save();

      return res.status(200).json({
        status: true,
        msg: 'Post Disliked',
        likesCount: post.likes.length,
      });
    }

    await Like.create({ userId: id, postId });

    post.likes.push(id);
    await post.save();

    return res.status(201).json({
      status: true,
      msg: 'Post Liked',
      likesCount: post.likes.length,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      msg: error.message,
    });
  }
};

const commentPost = async (req, res) => {
  const { id } = req.user;
  const { postId } = req.params;
  const { comment } = req.body;

  try {
    // check for the post
    const post = await Post.findById(postId);
    if (!post) {
      res.status(401).json({ msg: 'not post' });
    }

    // creating comment
    const postComment = await Comment.create({
      userId: id,
      postId,
      comment,
    });

    // push comment to the post
    await Post.findByIdAndUpdate(postId, {
      $push: { comments: postComment._id },
    });

    const populatedComment = await postComment.populate(
      'userId',
      'name username avatar'
    );

    io.to(`post:${postId}`).emit('postComment', {
      postId,
      comment: populatedComment,
    });

    res.status(201).json({ status: true, Comment: populatedComment });
  } catch (error) {
    res.status(500).json(error.message);
  }
};

const getAllPosts = async (req, res) => {
  try {
    // search
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const posts = await Post.find(query)
      .populate('author', 'name username avatar')
      .populate('likes', 'name username')
      .populate('comments', 'username comment')
      .sort({ createdAt: -1 });

    const likedPost = posts.map((post) => {
      return {
        ...post._doc,
        likesCount: post.likes.length,
        commentsCount: post.comments.length,
      };
    });

    res.status(200).json({
      status: 'true',
      posts: likedPost,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'internal server error', error: error.message });
  }
};

const updatePost = async (req, res) => {
  const { id } = req.user;
  const { postId } = req.params;
  const { title, description, interest } = req.body;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ message: 'not found' });
    }

    if (post.author.toString() !== id) {
      res.status(403), json({ message: 'not allowed' });
    }

    const update = await Post.findByIdAndUpdate(
      postId,
      { title, description, interest },
      { new: true }
    ).populate('author', 'name username avatar');

    res.status(200).json({ message: 'post updated', update });
  } catch (error) {
    res.status(500).json({ message: 'internal server error', error });
  }
};

const deletePost = async (req, res) => {
  const { id } = req.user;
  const { postId } = req.params;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ message: 'not fpund' });
    }

    if (post.author.toString() !== id) {
      res.status(403).json({ message: 'not allowed' });
    }

    await Post.findByIdAndDelete(postId);

    res.status(200).json({ message: 'post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'internal server error' });
  }
};

export {
  createPost,
  getAllPosts,
  updatePost,
  deletePost,
  likePost,
  commentPost,
};
