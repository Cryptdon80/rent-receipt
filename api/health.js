import { handleVercel } from "./_proof.mjs";

export default function handler(req, res) {
  return handleVercel(req, res, { build: "Rent", slug: "rent", repo: "Cryptdon80/rent-receipt" });
}
