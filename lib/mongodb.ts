import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient>;

if (!uri) {
  // Ne pas casser le build si l'env manque; l'erreur sera levée à l'usage.
  clientPromise = new Proxy({} as Promise<MongoClient>, {
    get() {
      throw new Error("MONGODB_URI manquant dans les variables d'environnement.");
    },
  });
} else {
  const client = new MongoClient(uri);
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  } else {
    clientPromise = client.connect();
  }
}

export default clientPromise;
