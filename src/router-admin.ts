import express from "express";
import bookController from "./controllers/book.controll";
import productController from "./controllers/product.controll";
import makeUploader from "./libs/utils/uploader";
const routerAdmin = express.Router();

// Book
routerAdmin.get("/", bookController.goHome);
routerAdmin
  .get("/login", bookController.getLogin)
  .post("/login", bookController.processLogin);
routerAdmin
  .get("/signup", bookController.getSignup)
  .post(
    "/signup",
    makeUploader("members").single("memberImage"),
    bookController.processSignup
  );

routerAdmin.get("/logout", bookController.logout);
routerAdmin.get("/check-me", bookController.checkAuthSession);

// Product
routerAdmin.get(
  "/product/all",
  bookController.verifyRestaurant,
  productController.getAllProducts
);
routerAdmin.post(
  "/product/create",
  bookController.verifyRestaurant,
  makeUploader("products").array("bookImages", 5),
  productController.createNewProduct
);
routerAdmin.post(
  "/product/:id",
  bookController.verifyRestaurant,
  productController.updateChosenProduct
);

// User
routerAdmin.get(
  "/user/all",
  bookController.verifyRestaurant,
  bookController.getUsers
);
routerAdmin.post(
  "/user/edit",
  bookController.verifyRestaurant,
  bookController.updateChosenUSer
);

export default routerAdmin;
