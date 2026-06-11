import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ProductCard from "../components/ProductCards";
import { fetchProducts } from "../redux/features/products/productSlice";

function Home({ onViewDetails }) {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const productStatus = useSelector((state) => state.products.status);
  const productError = useSelector((state) => state.products.error);
  const totalPages = useSelector((state) => state.products.totalPages);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchProducts(currentPage));
  }, [currentPage, dispatch]);

  return (
    <section className="products-page">
      <div className="products-toolbar">
        <h2>Products</h2>

        <p className="products-count">Showing {products.length} products</p>
      </div>

      {productStatus === "loading" ? (
        <p className="products-empty">Loading products...</p>
      ) : productStatus === "failed" ? (
        <p className="products-error">{productError}</p>
      ) : products.length === 0 ? (
        <p className="products-empty">No products found.</p>
      ) : (
        <>
        <div className="products-grid">
          {products.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Prev
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Next
            </button>
          </div>
        )}
        </>
      )}
    </section>
  );
}

export default Home;
