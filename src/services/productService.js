import { BASE_URL } from "./config";

const headers = {
  "Content-Type": "application/json",
};

const PRODUCTS_PER_PAGE = 8;

const handleResponse = async (response, errorMessage) => {
  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json();
};

export const getProducts = async (page = 1) => {
  try {
    const skip = (page - 1) * PRODUCTS_PER_PAGE;
    const response = await fetch(
      `${BASE_URL}/products?limit=${PRODUCTS_PER_PAGE}&skip=${skip}`
    );

    return handleResponse(response, "Failed to fetch products");
  } catch (error) {
    throw new Error("Failed to fetch products", { cause: error });
  }
};

export const getProductById = async (productId) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${productId}`);

    return handleResponse(response, "Failed to fetch product");
  } catch (error) {
    throw new Error("Failed to fetch product", { cause: error });
  }
};

export const addProduct = async (product) => {
  try {
    const response = await fetch(`${BASE_URL}/products/add`, {
      method: "POST",
      headers,
      body: JSON.stringify(product),
    });

    return handleResponse(response, "Failed to add product");
  } catch (error) {
    throw new Error("Failed to add product", { cause: error });
  }
};

export const updateProduct = async (productId, product) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${productId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(product),
    });

    return handleResponse(response, "Failed to update product");
  } catch (error) {
    throw new Error("Failed to update product", { cause: error });
  }
};

export const deleteProduct = async (productId) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${productId}`, {
      method: "DELETE",
    });

    return handleResponse(response, "Failed to delete product");
  } catch (error) {
    throw new Error("Failed to delete product", { cause: error });
  }
};
