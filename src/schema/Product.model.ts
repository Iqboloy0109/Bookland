import mongoose, { Schema } from "mongoose";
import {
  BookFormat,
  BookGenre,
  BookStatus,
  BookCondition,
} from "../libs/enums/product.enum";

const bookSchema = new Schema(
  {
    bookStatus: {
      type: String,
      enum: BookStatus,
      default: BookStatus.PAUSE,
    },

    bookGenre: {
      type: String,
      enum: BookGenre,
      required: true,
    },

    bookTitle: {
      type: String,
      required: true,
    },

    bookAuthor: {
      type: String,
      required: true,
    },

    bookPrice: {
      type: Number,
      required: true,
    },

    bookQuantity: {
      type: Number,
      required: true,
    },

    bookFormat: {
      type: String,
      enum: BookFormat,
      required: true,
    },

    bookPages: {
      type: Number,
    },

    bookCondition: {
      type: String,
      enum: BookCondition,
      required: true,
    },

    bookPublisher: {
      type: String,
    },

    bookPublicationYear: {
      type: Number,
    },

    bookDescription: {
      type: String,
    },

    bookImages: {
      type: [String],
      default: [],
    },

    bookViews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

bookSchema.index(
  { bookTitle: 1, bookAuthor: 1, bookFormat: 1 },
  { unique: true }
);

export default mongoose.model("Book", bookSchema);
