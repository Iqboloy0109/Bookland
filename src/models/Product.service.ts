import {
  Book,
  BookInput,
  BookInquiry,
  BookUpdateInput,
} from "../libs/types/product";
import Errors, { HttpCode, Message } from "./../libs/Errors";
import ProductModel from "../schema/Product.model";
import { shapeIntoMongooseObjectId } from "../libs/config";
import { T } from "../libs/types/common";
import { BookStatus } from "../libs/enums/product.enum";
import { ObjectId } from "mongoose";
import { ViewInput } from "../libs/types/view";
import { ViewGroup } from "../libs/enums/view.enum";
import ViewService from "./View.service";

class ProductService {
  private readonly productModel;
  public viewService;
  constructor() {
    this.productModel = ProductModel;
    this.viewService = new ViewService();
  }

  //SPA
  public async getProducts(
    inquiry: BookInquiry
  ): Promise<{ results: Book[]; total: number }> {
    const match: any = { bookStatus: BookStatus.PROCESS };

    if (inquiry.bookGenre) match.bookGenre = inquiry.bookGenre;
    if (inquiry.bookFormat) match.bookFormat = inquiry.bookFormat;
    if (inquiry.bookCondition) match.bookCondition = inquiry.bookCondition;

    if (
      typeof inquiry.minPrice === "number" ||
      typeof inquiry.maxPrice === "number"
    ) {
      match.bookPrice = {};
      if (typeof inquiry.minPrice === "number")
        match.bookPrice.$gte = inquiry.minPrice;
      if (typeof inquiry.maxPrice === "number")
        match.bookPrice.$lte = inquiry.maxPrice;
    }

    if (inquiry.search) {
      match.bookTitle = { $regex: new RegExp(inquiry.search, "i") };
    }

    // Count total matching documents (without pagination)
    const total = await this.productModel.countDocuments(match);

    const sort: any = {};
    switch (inquiry.order) {
      case "bookPrice_asc":
        sort.bookPrice = 1;
        break;
      case "bookPrice_desc":
        sort.bookPrice = -1;
        break;
      case "bookViews":
        sort.bookViews = -1;
        break;
      case "createdAt":
      default:
        sort.createdAt = -1;
    }

    const skip = (inquiry.page - 1) * inquiry.limit;

    const results = await this.productModel
      .aggregate([
        { $match: match },
        { $sort: sort },
        { $skip: skip },
        { $limit: inquiry.limit },
      ])
      .exec();

    if (!results || results.length === 0) {
      return { results: [], total: 0 };
    }

    return { results, total };
  }

  public async getProduct(
    memberId: ObjectId | null,
    id: string
  ): Promise<Book> {
    const productId = shapeIntoMongooseObjectId(id);

    let result = await this.productModel
      .findOne({
        _id: productId,
        productStatus: BookStatus.PROCESS,
      })
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    if (memberId) {
      // view existance
      const input: ViewInput = {
        memberId: memberId,
        viewRefId: productId,
        viewGroup: ViewGroup.PRODUCT,
      };
      const existView = await this.viewService.checkViewExistence(input);

      console.log("exist:", !!existView);
      // create view
      if (!existView) {
        console.log("Planning to insert new view");
        await this.viewService.insertMemberView(input);

        // increase target view
        result = await this.productModel
          .findByIdAndUpdate(
            productId,
            { $inc: { bookViews: +1 } },
            { new: true }
          )
          .exec();
      }
    }

    return result;
  }

  //BSSR
  public async getAllProducts(): Promise<Book[]> {
    const result = await this.productModel.find().exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  public async createNewProduct(input: BookInput): Promise<Book> {
    try {
      return await this.productModel.create(input);
    } catch (err) {
      console.error("Error, model:createNewProduct:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async updateChosenProduct(
    id: string,
    input: BookUpdateInput
  ): Promise<Book> {
    // string => ObjectId
    id = shapeIntoMongooseObjectId(id);
    const result = await this.productModel
      .findOneAndUpdate({ _id: id }, input, { new: true })
      .exec();
    if (!result)
      throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATED_FAILED);

    return result;
  }
}
export default ProductService;
