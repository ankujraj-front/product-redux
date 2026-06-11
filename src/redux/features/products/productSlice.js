import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getProductById,
  getProducts,
} from "../../../services/productService";

const initialState = {
  items: [],
  status: "idle",
  error: null,
  total: 0,
  limit: 8,
  currentPage: 1,
  totalPages: 1,
  selectedProduct: null,
  selectedProductStatus: "idle",
  selectedProductError: null,
};

const USD_TO_INR = 83;

const formatCategory = (category) => {
  return category
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatProduct = (product) => ({
  id: product.id,
  title: product.title,
  price: Math.round(product.price * USD_TO_INR),
  category: formatCategory(product.category),
  description: product.description,
  image: product.thumbnail || product.images?.[0],
  rating: {
    rate: product.rating,
    count: product.stock,
  },
});

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts", async (page = 1) => {
    const data = await getProducts(page);

    return {
      items: data.products.map(formatProduct),
      total: data.total,
      limit: data.limit,
      currentPage: page,
      totalPages: Math.ceil(data.total / data.limit),
    };
  }
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (productId) => {
    const product = await getProductById(productId);

    return formatProduct(product);
  }
);

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.limit = action.payload.limit;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Unable to fetch products";
      })
      .addCase(fetchProductById.pending, (state) => {
        state.selectedProductStatus = "loading";
        state.selectedProduct = null;
        state.selectedProductError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.selectedProductStatus = "succeeded";
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.selectedProductStatus = "failed";
        state.selectedProductError =
          action.error.message || "Unable to fetch product";
      });
  },
});

export default productSlice.reducer;
