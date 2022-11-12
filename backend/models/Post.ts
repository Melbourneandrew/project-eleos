import mongoose from "mongoose";

interface IPost {
  user: object;
  content: string;
  likeCount: number;
  likers: Array<object>;
  commentCount: number;
  comments: Array<object>;
}

const PostSchema = new mongoose.Schema<IPost>({
  user: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    required: true
  },
  content: {
    type: String,
    defualt: "",
  },
  likeCount:{
    type: Number,
    default: 0,
  },
  likers:{
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
    select: false
  },
  commentCount: {
    type: Number,
    default: 0,
  },
  comments:{
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Comment",
    default: [],
    select: false
  },
});

export default mongoose.model<IPost>("Post", PostSchema);
