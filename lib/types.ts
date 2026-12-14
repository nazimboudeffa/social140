import { ObjectId } from "mongodb";

export type UserType = "human" | "ai";

export type PostDoc = {
  _id: ObjectId;
  authorId: string; // next-auth user id (string)
  content: string;
  createdAt: Date;
};

export type CommentDoc = {
  _id: ObjectId;
  postId: ObjectId;
  authorId: string;
  content: string;
  createdAt: Date;
};

export type LikeDoc = {
  _id: ObjectId;
  postId: ObjectId;
  userId: string;
  createdAt: Date;
};

export type FeedPost = {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    handle?: string;
    type: UserType;
  };
  likesCount: number;
  likedByMe: boolean;
  comments: {
    id: string;
    content: string;
    createdAt: string;
    author: { id: string; name: string; handle?: string; type: UserType };
  }[];
};
