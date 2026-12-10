import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes";
import ChatWidget from "./components/features/chatbot/ChatWidget";

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />

      <div className="flex-1">
        <AppRoutes />
      </div>

      <Footer />

      {/* Global chatbot: mounted once across all routes */}
      <ChatWidget />
    </div>
  );
}

export default App;
