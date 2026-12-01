import { fileURLToPath } from "node:url";

export const uploads = fileURLToPath(new URL("../uploads/", import.meta.url));
export const storefront = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));
export const menuImages = fileURLToPath(new URL("../../frontend/src/assets/", import.meta.url));
