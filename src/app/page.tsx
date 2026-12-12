
"use client";

import { useState } from "react";
import { tools } from "@/registry/tools";

const categories = [
  {
    id: "pdf",
    name: "PDF Tools",
    description: "Work with PDF files",
    icon: "📄",
  },
  {
    id: "image",
    name: "Image Tools",
    description: "Edit and convert images",
    icon: "🖼️",
  },
  {
    id: "text",
    name: "Text Tools",
    description: "Format and manage text",
    icon: "📝",
  },
  {
    id: "developer",
    name: "Developer Tools",
    description: "Utilities for developers",
    icon: "💻",
  },
  {
    id: "qr",
    name: "QR Tools",
    description: "Create and scan QR codes",
    icon: "🔳",
  },
  {
    id: "calculator",
    name: "Calculators",
    description: "Quick everyday calculations",
    icon: "🧮",
  },
];


export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");


  const filteredCategories = categories.filter((category) => {
    const keyword = searchTerm.toLowerCase();

    const matchesCategory =
      category.name.toLowerCase().includes(keyword) ||
      category.description.toLowerCase().includes(keyword);

    const matchesTool = tools.some(
      (tool) =>
        tool.category === category.id &&
        (tool.name.toLowerCase().includes(keyword) ||
          tool.description.toLowerCase().includes(keyword))
    );

    return matchesCategory || matchesTool;
  });


  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <h1 className="text-xl font-bold tracking-tight">
            You May Need It<span className="text-blue-600">!</span>
          </h1>

          <nav className="flex items-center gap-6 text-sm">
            <a href="#tools" className="hover:text-blue-600">Tools</a>
            <a href="#about" className="hover:text-blue-600">About</a>
            <a href="#support" className="hover:text-blue-600">Support</a>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600">
          Simple tools for everyday tasks
        </p>

        <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Small tools.
          <br />
          Big convenience.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Useful online tools to make your work and study easier.
          Simple, convenient and free to use.
        </p>

        <div className="mx-auto mt-10 flex max-w-xl items-center rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="mr-3">🔍</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search for a tool..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-8">
          <h3 className="text-2xl font-bold">Explore our tools</h3>
          <p className="mt-2 text-slate-600">
            Everything you need, organized in one place.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => {
            const categoryTools = tools.filter(
              (tool) => tool.category === category.id
            );

            const activeTool = categoryTools.find(
              (tool) => tool.status === "active"
            );

            return (
              <a
                key={category.id}
                href={activeTool ? `/tools/${activeTool.slug}` : "#tools"}
                className="block rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="text-3xl">{category.icon}</div>

                <h4 className="mt-4 font-bold">{category.name}</h4>

                <p className="mt-2 text-sm text-slate-500">
                  {category.description}
                </p>

                <p className="mt-3 text-xs font-medium text-blue-600">
                  {categoryTools.length} tools available
                </p>
              </a>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <p className="py-10 text-center text-slate-500">
            No matching categories found.
          </p>
        )}
      </section>

      <footer id="about" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-10 text-center">
          <p className="font-semibold">You May Need It!</p>
          <p className="mt-2 text-sm text-slate-500">
            Small tools. Big convenience.
          </p>
          <p id="support" className="mt-4 text-xs text-slate-400">
            Made to make everyday tasks easier.
          </p>
        </div>
      </footer>
    </main>
  );
}
