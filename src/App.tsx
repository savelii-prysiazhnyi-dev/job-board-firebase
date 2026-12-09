import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-dvh w-screen items-center justify-center bg-canvas text-sm text-text-secondary">
        Initializing workspace...
      </div>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1b1d21",
            color: "#f1f3f5",
            border: "1px solid #2e323b",
            borderRadius: "12px",
            fontSize: "13px",
          },
        }}
      />
    </BrowserRouter>
  );
}
