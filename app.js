import express from 'express';
import 'dotenv/config';
import mongoose from 'mongoose';
import userRoutes from './routes/user.js';
import postRoutes from './routes/postRoute.js';
import { Server } from 'socket.io';
import { createServer } from 'http';

const app = express();
const server = createServer(app);
const io = new Server(server);

const port = process.env.PORT;
const mongoDB_URI = process.env.MONGODB_URI;

app.use(express.json());
app.use('/api/user', userRoutes);
app.use('/api/post', postRoutes);
app.use(express.static('./public'));

app.get('/', (req, res) => {
  return res.sendFile('./public/index.html');
});

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('joinPost', (postId) => {
    socket.join(`post:${postId}`);
  });

  socket.on('new comment', ({ postId, comment }) => {
    if (!postId || !comment?.trim()) return;

    io.to(`post:${postId}`).emit('commentAdded', {
      comment: comment.trim(),
      createdAt: new Date().toString(),
    });
  });

  socket.on('disconnect', (socket) => {
    console.log('socket disconnected', socket.id);
  });
});
const connectDB = async () => {
  try {
    await mongoose.connect(mongoDB_URI);
    console.log('MongoDB connected Successfully');
  } catch (error) {
    console.error('mongoDB connection failed ', error);
  }
};

server.listen(port, () => {
  connectDB();
  console.log(`server is running on port: ${port}`);
});
