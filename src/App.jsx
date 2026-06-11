import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Home from "./pages/Home";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./App.css";
import MainLayout from "./layout/MainLayout";
import ProductDetails from "./pages/ProductDetails";
import { fetchAuthUser } from "./redux/features/auth/authSlice";

function App() {
  const dispatch = useDispatch();
  const accessToken = useSelector((state) => state.auth.accessToken);
  const [selectedProductId, setSelectedProductId] = useState(null);

  useEffect(() => {
    if (accessToken) {
      dispatch(fetchAuthUser());
    }
  }, [accessToken, dispatch]);

  return (
    <>
       <MainLayout>
          {selectedProductId ? (
            <ProductDetails
              key={selectedProductId}
              productId={selectedProductId}
              onBack={() => setSelectedProductId(null)}
              onViewDetails={setSelectedProductId}
            />
          ) : (
            <Home onViewDetails={setSelectedProductId} />
          )}
        </MainLayout> 
    </>
  );
}

export default App;
