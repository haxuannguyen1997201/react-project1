import '../App.css'

export default function FilterView({ colorOptions, selectedColors, onToggleColor }) {
  return (
    <aside className="shopSidebar" aria-label="Filters">
          <div className="filterCard">
            <h2 className="filterTitle">Filter by</h2>
            <div className="filterList" role="group" aria-label="Filter by color">
              {colorOptions.map(({ color, count }) => (
                <label key={color} className="filterItem">
                  <input
                    type="checkbox"
                    checked={selectedColors.has(color)}
                    onChange={() => onToggleColor(color)}
                  />
                  <span className="filterColor">{color}</span>
                  <span className="filterCount">({count})</span>
                </label>
              ))}
            </div>
          </div>
        </aside>
  )
}
