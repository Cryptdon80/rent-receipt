import { handleNetlify } from "../../api/_proof.mjs";

export default async (req) =>
  handleNetlify(req, { build: "Rent", slug: "rent", repo: "Cryptdon80/rent-receipt" });

export const config = { path: "/api/health" };
