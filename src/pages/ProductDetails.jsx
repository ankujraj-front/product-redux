import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import SlickSlider from "react-slick";
import { addToCart, openCart } from "../redux/features/cart/cartSlice";
import {
  fetchProductById,
  fetchProducts,
} from "../redux/features/products/productSlice";

const Slider = SlickSlider.default || SlickSlider;

function ProductDetails({ productId, onBack, onViewDetails }) {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const productStatus = useSelector((state) => state.products.status);
  const product = useSelector((state) => state.products.selectedProduct);
  const selectedProductStatus = useSelector(
    (state) => state.products.selectedProductStatus
  );
  const selectedProductError = useSelector(
    (state) => state.products.selectedProductError
  );

  useEffect(() => {
    dispatch(fetchProductById(productId));
  }, [dispatch, productId]);

  useEffect(() => {
    if (products.length === 0 && productStatus === "idle") {
      dispatch(fetchProducts(1));
    }
  }, [dispatch, productStatus, products.length]);

  if (selectedProductStatus === "loading") {
    return <p className="products-empty detail-message">Loading product...</p>;
  }

  if (selectedProductStatus === "failed") {
    return (
      <section className="product-details-page">
        <button className="back-button" onClick={onBack}>
          Back to Products
        </button>
        <p className="products-error">{selectedProductError}</p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-details-page">
        <button className="back-button" onClick={onBack}>
          Back to Products
        </button>
        <p className="products-empty">Product not found.</p>
      </section>
    );
  }

  const relatedProducts = products.filter((item) => {
    return item.category === product.category && item.id !== product.id;
  });
  const sliderImages = [product, ...relatedProducts.slice(0, 3)];
  const rating = product.rating?.rate || 4.5;
  const reviewCount = product.rating?.count || 120;
  const imageSliderSettings = {
    arrows: true,
    dots: true,
    infinite: sliderImages.length > 1,
    slidesToShow: 1,
    slidesToScroll: 1,
  };
  const relatedSliderSettings = {
    arrows: true,
    dots: false,
    infinite: relatedProducts.length > 3,
    slidesToShow: Math.min(3, relatedProducts.length),
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 900,
        settings: {
          slidesToShow: Math.min(2, relatedProducts.length),
        },
      },
      {
        breakpoint: 700,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  return (
    <section className="product-details-page">
      <button className="back-button" onClick={onBack}>
        Back to Products
      </button>

      <div className="product-details">
        <div className="product-gallery">
          <Slider {...imageSliderSettings}>
            {sliderImages.map((item) => (
              <div className="gallery-slide" key={item.id}>
                <img src={item.image} alt={item.title} />
              </div>
            ))}
          </Slider>
        </div>

        <div className="product-info">
          <p className="detail-category">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="detail-rating">
            {rating} rating | {reviewCount} reviews
          </p>
          <p className="detail-price">Rs {product.price}</p>
          <p className="detail-description">{product.description}</p>

          <div className="detail-actions">
            <button
              onClick={() => {
                dispatch(addToCart(product));
                dispatch(openCart());
              }}
            >
              Add to Cart
            </button>
            <button className="secondary-button" onClick={onBack}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="related-products">
          <div className="related-header">
            <h2>Related Products</h2>
          </div>

          <Slider {...relatedSliderSettings} className="related-slider">
            {relatedProducts.map((item) => (
              <button
                className="related-card"
                key={item.id}
                onClick={() => onViewDetails(item.id)}
              >
                <img src={item.image} alt={item.title} />
                <span>{item.title}</span>
                <strong>Rs {item.price}</strong>
              </button>
            ))}
          </Slider>
        </div>
      )}
    </section>
  );
}

export default ProductDetails;
