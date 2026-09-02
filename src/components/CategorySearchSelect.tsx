import React, { useState, useRef, useEffect, useMemo } from 'react';
import { CategoryRate } from '../types';
import { Search, ChevronDown, Check, X, Tag } from 'lucide-react';

interface CategorySearchSelectProps {
  categories: CategoryRate[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  currencySymbol: string;
}

export const CategorySearchSelect: React.FC<CategorySearchSelectProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCategory = useMemo(() => {
    return categories.find((c) => c.id === selectedCategoryId) || categories[0];
  }, [categories, selectedCategoryId]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const q = searchQuery.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.notes && c.notes.toLowerCase().includes(q))
    );
  }, [categories, searchQuery]);

  // Group filtered categories by group
  const groupedCategories = useMemo(() => {
    const map = new Map<string, CategoryRate[]>();
    filteredCategories.forEach((cat) => {
      const g = cat.group || 'Other';
      if (!map.has(g)) {
        map.set(g, []);
      }
      map.get(g)!.push(cat);
    });
    return Array.from(map.entries());
  }, [filteredCategories]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (id: string) => {
    onSelectCategory(id);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-brand-500" />
          <span>eBay Listing Category</span>
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
          Type to filter
        </span>
      </label>

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-sm text-left hover:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex flex-col min-w-0 pr-2">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
            {selectedCategory ? selectedCategory.name : 'Select a category'}
          </span>
          {selectedCategory && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {selectedCategory.group} • Base Rate: {selectedCategory.basePercent}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800">
            {selectedCategory?.basePercent}%
          </span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in">
          {/* Search Box */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-slate-50/70 dark:bg-slate-850">
            <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1.5" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category (e.g., Electronics, Guitars, Shoes)..."
              className="w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none py-1"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Results List */}
          <div className="max-h-64 overflow-y-auto p-1.5 divide-y divide-slate-100 dark:divide-slate-800/60">
            {groupedCategories.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No matching categories found. Try a different search term.
              </div>
            ) : (
              groupedCategories.map(([groupName, items]) => (
                <div key={groupName} className="py-1">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {groupName}
                  </div>
                  {items.map((item) => {
                    const isSelected = item.id === selectedCategoryId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs sm:text-sm transition-colors ${
                          isSelected
                            ? 'bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 pr-2">
                          {isSelected && <Check className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />}
                          <span className="truncate">{item.name}</span>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {item.basePercent}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
