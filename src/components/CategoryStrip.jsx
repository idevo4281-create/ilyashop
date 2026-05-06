const categoryImages = {
  Dresses:
    "https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=600&q=80",
  Tops:
    "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80",
  Pants:
    "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80",
  Jackets:
    "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80",
  Sets:
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
}

function CategoryStrip({ categories, activeCategory, onSelect }) {
  return (
    <section id="categories" className="mb-14 scroll-mt-28">
      <h2 className="brand-heading mb-6 text-3xl">Featured Categories</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {categories
          .filter((category) => category !== "All")
          .map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onSelect(category)}
              className={`group overflow-hidden rounded-2xl border text-left transition ${
                activeCategory === category
                  ? "border-stone-900 shadow-md"
                  : "border-stone-200 hover:border-stone-400"
              }`}
            >
              <img
                src={categoryImages[category]}
                alt={category}
                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="block px-4 py-3 text-sm font-medium text-stone-800">{category}</span>
            </button>
          ))}
      </div>
    </section>
  )
}

export default CategoryStrip
