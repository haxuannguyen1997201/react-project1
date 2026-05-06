import { Link } from 'react-router-dom'

export default function Toolbar({ search, onSearchChange, onReset }) {
  return (
    <div className="shopToolbar">
      <label className="shopSearch">
        <span className="shopSearchLabel">Search:</span>
        <input
          className="shopSearchInput"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products..."
        />
      </label>
      <button type="button" className="shopReset" onClick={onReset}>
        Reset
      </button>
      <Link to="/add" className="primaryButton shopAddButton">
        Add product
      </Link>
    </div>
  )
}
