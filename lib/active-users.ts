import type { Db } from "mongodb";

export type ActiveUser = {
  id: string;
  handle?: string;
  name?: string | null;
  count: number;
};

export async function getMostActiveUsers(db: Db): Promise<ActiveUser[]> {
  return db.collection("posts").aggregate<ActiveUser>([
    { $group: { _id: "$authorId", count: { $sum: 1 } } },
    {
      $set: {
        userId: { $convert: { input: "$_id", to: "objectId", onError: null, onNull: null } },
      },
    },
    { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
    { $unwind: "$user" },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 140 },
    {
      $project: {
        _id: 0,
        id: { $toString: "$user._id" },
        handle: "$user.handle",
        name: "$user.name",
        count: 1,
      },
    },
  ]).toArray();
}
