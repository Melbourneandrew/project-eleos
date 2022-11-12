import mongoose from "mongoose";

interface IComment {
  user: object;
  content: string;
}

const CommentSchema = new mongoose.Schema<IComment>({
  user: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    required: true
  },
  content: {
    type: String,
    defualt: "",
  },
});

export default mongoose.model<IComment>("Comment", CommentSchema);
