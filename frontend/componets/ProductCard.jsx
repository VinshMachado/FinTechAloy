function ProductCard({ product, setActiveProduct }) {
  const title = product.ProductName ?? product.name ?? "Untitled Product";
  const numericPrice = typeof product.price === "number" ? product.price : null;
  const isOutOfStock = typeof product.stock === "number" && product.stock === 0;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
      <div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="font-semibold uppercase tracking-wide text-blue-600">
            {product.category ?? `ID #${product.productId ?? product._id}`}
          </span>
          {product.rating != null && <span>★ {product.rating}</span>}
        </div>

        <h2 className="mt-2 text-lg font-semibold text-gray-900 capitalize">
          {title}
        </h2>

        <p className="mt-1 text-sm text-gray-600">{product.description}</p>
      </div>

      <div className="mt-5 border-t pt-4">
        <div className="mb-3 flex items-center justify-between text-xs text-gray-500">
          {numericPrice !== null ? (
            <span className="text-lg font-bold text-gray-900">
              ${numericPrice.toFixed(2)}
            </span>
          ) : (
            <span>ID: {product.productId}</span>
          )}

          {typeof product.stock === "number" ? (
            <span>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          ) : (
            <span>Ref: {product._id.slice(-6)}</span>
          )}
        </div>

        <button
          disabled={isOutOfStock}
          onClick={() => setActiveProduct?.(product)}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {isOutOfStock ? "Sold Out" : "Select Product"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
