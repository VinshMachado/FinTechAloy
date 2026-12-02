"use client";
import React, { useEffect, useMemo, useState } from "react";
import BuyNowModal from "../componets/ProductCard";
import SignUpForm from "../componets/Signin";

import ProductCard, { Product } from "../componets/ProductCard.js";

export default function ProductDashboardPage() {
  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">
      <SignUpForm />
    </main>
  );
}
