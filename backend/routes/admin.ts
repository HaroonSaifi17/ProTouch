import { randomUUID } from "node:crypto";
import * as fs from "fs";
import express, { Request, Response } from "express";
import ServiceModel from "./../models/services";
const router = express.Router();
import multer from "multer";
import ProductModel from "../models/product";
import OrderModel from "../models/order";
const passport = require("passport");
const jwt = require("jsonwebtoken");

async function removeImage(filename: string) {
  if (!filename || /[\\/]/.test(filename) || filename.startsWith(".")) return;
  await fs.promises.rm("./files/images/" + filename, { force: true });
}

const storage = multer.diskStorage({
  destination: "./files/images",
  filename(_req, file, cb) {
    const format = file.mimetype.split("/")[1];
    cb(null, randomUUID() + "." + format);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype));
  },
});

router.post(
  "/addService",
  passport.authenticate("adminJwt", { session: false }),
  upload.single("img"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) return res.status(400).json({ message: "A JPEG, PNG, WebP or GIF is required" });
      const { name, description } = req.body;
      const service = new ServiceModel({
        img: req.file?.filename,
        name,
        description,
      });

      await service.save();

      res.status(201).json({ message: "Added successfully" });
    } catch (err: any) {
      res.status(500).json({ message: "Failed to add", error: err.message });
    }
  }
);
router.post(
  "/addProduct",
  passport.authenticate("adminJwt", { session: false }),
  upload.single("img"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) return res.status(400).json({ message: "A JPEG, PNG, WebP or GIF is required" });
      const { name, description, id, price } = req.body;
      const product = new ProductModel({
        img: req.file?.filename,
        name,
        description,
        price: parseInt(price),
      });

      await product.save();
      const productId = product._id.toString();
      await ServiceModel.findByIdAndUpdate(
        id,
        { $push: { products: productId } },
        { new: true }
      );

      res.status(201).json({ message: "Added successfully" });
    } catch (err: any) {
      res.status(500).json({ message: "Failed to add", error: err.message });
    }
  }
);

router.post(
  "/login",
  passport.authenticate("local", { session: false }),
  (req: Request, res: Response) => {
    try {
      const token = jwt.sign(
        { username: process.env.ADMIN_USERNAME },
        process.env.JWT_ADMIN_SECRET,
        {
          expiresIn: "10h",
        }
      );
      res.send({ adminToken: token }).end();
    } catch (error) {
      res.status(401).send(error).end();
    }
  }
);
router.delete(
  "/deleteService/:id",
  passport.authenticate("adminJwt", { session: false }),
  async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const service = await ServiceModel.findByIdAndDelete(id);
      if (!service) return res.sendStatus(404);
      const products = await ProductModel.find({ _id: { $in: service.products } }).select("img");
      await ProductModel.deleteMany({ _id: { $in: service.products } });
      await Promise.all([service, ...products].map(item => removeImage(item.img)));
      res.status(200).end();
    } catch (error) {
      res.status(401).send(error).end();
    }
  }
);
router.delete(
  "/deleteProduct/",
  passport.authenticate("adminJwt", { session: false }),
  async (req: Request, res: Response) => {
    try {
      const sid = req.query.sid;
      const pid = req.query.pid;
      if (typeof sid !== "string" || typeof pid !== "string") return res.sendStatus(400);
      const service = await ServiceModel.findOneAndUpdate(
        { _id: sid, products: pid },
        { $pull: { products: pid } }
      );
      if (!service) return res.sendStatus(404);
      const product = await ProductModel.findByIdAndDelete(pid);
      if (product) await removeImage(product.img);
      res.status(200).end();
    } catch (error) {
      res.status(401).send(error).end();
    }
  }
);
router.get(
  "/dashboard",
  passport.authenticate("adminJwt", { session: false }),
  async (req: Request, res: Response) => {
    try {
      const orders = await OrderModel.find();
      res.send(orders).end();
    } catch (error) {
      res.status(401).send(error).end();
    }
  }
);
router.get(
  "/completeOrder/:id",
  passport.authenticate("adminJwt", { session: false }),
  async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const updatedOrder = await OrderModel.findByIdAndUpdate(
        id,
        { pending: false },
        { new: true }
      );
      if (!updatedOrder) {
        return res.status(404).send("Order not found").end();
      }
      res.status(200).end();
    } catch (error) {
      res.status(401).send(error).end();
    }
  }
);
export default router;
