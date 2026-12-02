function ProductCard({ product, setActiveProduct }) {
  return (
    <article
      key={product.id}
      className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-xs"
    >
      <div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="font-semibold uppercase tracking-wide text-blue-600">
            {product.category}
          </span>
          <span>★ {product.rating}</span>
        </div>

        <h2 className="mt-2 text-lg font-semibold text-gray-900">
          {product.name}
        </h2>

        <p className="mt-1 text-sm text-gray-600">
          {product.description}
        </p>
      </div>

      <div className="mt-5 border-t pt-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </span>

          <span className="text-xs text-gray-500">
            {product.stock > 0
              ? `${product.stock} in stock`
              : "Out of stock"}
          </span>
        </div>

        <button
          disabled={product.stock === 0}
          onClick={() => setActiveProduct(product)}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {product.stock === 0 ? "Sold Out" : "Buy Now"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
