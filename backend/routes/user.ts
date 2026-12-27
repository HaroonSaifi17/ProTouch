import express, { Request, Response } from "express";
import ServiceModel from "./../models/services";
const router = express.Router();
import ProductModel from "../models/product";
import OrderModel from "../models/order";

router.use("/image", express.static("./files/images", {
  dotfiles: "deny",
  index: false,
  setHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
  },
}));

router.get("/getService", async (req: Request, res: Response) => {
  try {
    const services = await ServiceModel.find();
    res.status(200).json(services);
  } catch (error: any) {
    res.status(401).send(error.message).end();
  }
});

router.get("/getProduct/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (!id) {
      throw new Error("Missing ID parameter");
    }
    const services = await ServiceModel.findById(id).select("products name");
    if (!services) return res.sendStatus(404);
    const productDetails = await Promise.all(
      services.products.map(async (productId) => {
        const product = await ProductModel.findById(productId);
        if (!product) {
          throw new Error(`Product with ID ${productId} not found`);
        }
        return product;
      }),
    );
    res.status(200).json({products:productDetails,name:services?.name});
  } catch (error: any) {
    res.status(401).send(error.message).end();
  }
});

router.post(
  "/book",
  async (req: Request, res: Response) => {
    try {
      const { name, totalprice , number,orders } = req.body;
      const items= JSON.parse(orders) 
      const order=new OrderModel({
        name:name,
        number:number,
        totalprice:totalprice,
        items: items,
        pending:true
      })
      await order.save() 
      res.status(201).json({ id: order._id });
    } catch (err: any) {
      res.status(500).json({ message: "Failed to add", error: err.message });
    }
  },
);

export default router;
