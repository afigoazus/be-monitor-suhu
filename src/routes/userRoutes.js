import { Router } from "express";
import { 
    fetchAllUsers, 
    createNewUser, 
    updateUsers,
    destroyUsers,
    fetchUserById,
    fetchUserByEmail,
} from "../controllers/userController.js";

const router = Router();

router.get("/", fetchAllUsers);
router.post("/create", createNewUser);
router.put("/edit/:id", updateUsers);
router.delete("/delete/:id", destroyUsers);
router.get("/:id", fetchUserById);
router.get("/:email", fetchUserByEmail);

export default router;
