import { useState } from "react";

function Header({ country, time, onSearch, loading }) {
  const [query, setQuery] = useState("");

  const formatDate = () =>
    time.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });

  const formatTime = () =>
    time.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      onSearch(trimmed);
      setQuery("");
    }
  };

  return (
    <>
      <div className="topbar">
        <div className="place">
          <div className="place-name display">
            {country ? `${country.city}, ${country.name}` : "Weather Dashboard"}
          </div>
          <div className="place-coords mono">
            {country ? country.coords : "Search any city worldwide"}
          </div>
        </div>
        <form className="search-bar" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Search city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading || !query.trim()}>
            {loading ? "..." : "\u2192"}
          </button>
        </form>
      </div>
      <div
        className="date-label mono"
        style={{ textAlign: "right", marginBottom: 14 }}
      >
        {formatDate()}
        <span className="today">{formatTime()}</span>
      </div>
    </>
  );
}

export default Header;
