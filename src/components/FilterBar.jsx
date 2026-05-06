function FilterBar({ categories, category, setCategory, priceRange, setPriceRange }) {
  return (
    <section id="filters" className="mb-10 grid gap-4 scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-2">
      <select
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="rounded-full border border-stone-300 px-4 py-2 text-sm outline-none focus:border-stone-500"
      >
        {categories.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <select
        value={priceRange}
        onChange={(event) => setPriceRange(event.target.value)}
        className="rounded-full border border-stone-300 px-4 py-2 text-sm outline-none focus:border-stone-500"
      >
        <option value="all">All Prices</option>
        <option value="0-600">Under 600 MAD</option>
        <option value="600-1000">600 - 1000 MAD</option>
        <option value="1000-2000">1000+ MAD</option>
      </select>
    </section>
  )
}

export default FilterBar
