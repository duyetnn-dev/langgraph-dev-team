import { useEffect } from "react";
import "./styles.scss";

export default function Home() {
  useEffect(() => {
    document.title = "Home Page";
  }, []);

  return (
    <main className="home-page">
      <h1>Home Page</h1>
    </main>
  );
}
