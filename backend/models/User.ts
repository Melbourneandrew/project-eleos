import mongoose from "mongoose";
const default_pfp =
  "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/658a25ba-5b3a-4974-3920-f4adb05e2d00/public";

interface IUser {
  name: string;
  handle: string;
  password: string;
  pfp: string;
  followers: Array<object>;
  following: Array<object>;
}

const UserSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
  },
  handle: {
    type: String,
  },
  password: {
    type: String,
  },
  pfp: {
    type: String,
  },
  //mongodb document id's of the users
  following: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
    select: false,
  },
  followers: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
    select: false,
  },
});

export default mongoose.model<IUser>('User', UserSchema);