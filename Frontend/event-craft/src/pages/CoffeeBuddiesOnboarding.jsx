import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Coffee,
  Heart,
  Users,
  MapPin,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
  Tag,
  Grid3x3,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import {
  getCoffeeBuddiesTags,
  createOrUpdateProfile,
} from "../lib/coffeeBuddiesApi";
import { fetchCategories } from "../lib/api";

const STEPS = [
  { id: 1, name: "Welcome", icon: Coffee },
  { id: 2, name: "Categories", icon: Grid3x3 },
  { id: 3, name: "Tags", icon: Tag },
  { id: 4, name: "Bio", icon: FileText },
  { id: 5, name: "Review", icon: CheckCircle2 },
];

export default function CoffeeBuddiesOnboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState([]);
  const [categories, setCategories] = useState([]);

  function handleNavigation() {
    navigate("/user-dashboard?tab=coffee", { replace: true });
  }

  const [formData, setFormData] = useState({
    category_ids: [],
    tag_ids: [],
    bio: "",
    is_active: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [tagsData, categoriesData] = await Promise.all([
        getCoffeeBuddiesTags(),
        fetchCategories({ pageSize: 100 }),
      ]);
      setTags(tagsData);
      setCategories(categoriesData.categories || []);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load data");
    }
  }

  function validateStep() {
    const errs = {};

    if (currentStep === 2 && formData.category_ids.length === 0) {
      errs.categories = "Please select at least one category";
    }

    if (currentStep === 3 && formData.tag_ids.length === 0) {
      errs.tags = "Please select at least one tag";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleNext() {
    if (!validateStep()) {
      toast.error("Please complete the required fields");
      return;
    }

    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  }

  function handleBack() {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }

  function toggleCategory(categoryId) {
    setFormData((prev) => ({
      ...prev,
      category_ids: prev.category_ids.includes(categoryId)
        ? prev.category_ids.filter((id) => id !== categoryId)
        : [...prev.category_ids, categoryId],
    }));
    setErrors((prev) => ({ ...prev, categories: null }));
  }

  function toggleTag(tagId) {
    setFormData((prev) => ({
      ...prev,
      tag_ids: prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter((id) => id !== tagId)
        : [...prev.tag_ids, tagId],
    }));
    setErrors((prev) => ({ ...prev, tags: null }));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      await createOrUpdateProfile(formData);
      toast.success("Coffee Buddies profile created successfully!");
      handleNavigation();
    } catch (error) {
      console.error("Error creating profile:", error);
      toast.error(error.response?.data?.message || "Failed to create profile");
    } finally {
      setLoading(false);
    }
  }

  function renderStepContent() {
    switch (currentStep) {
      case 1:
        return <WelcomeStep />;
      case 2:
        return (
          <CategoriesStep
            categories={categories}
            selected={formData.category_ids}
            onToggle={toggleCategory}
            error={errors.categories}
          />
        );
      case 3:
        return (
          <TagsStep
            tags={tags}
            selected={formData.tag_ids}
            onToggle={toggleTag}
            error={errors.tags}
          />
        );
      case 4:
        return (
          <BioStep
            value={formData.bio}
            onChange={(value) =>
              setFormData((prev) => ({ ...prev, bio: value }))
            }
          />
        );
      case 5:
        return (
          <ReviewStep formData={formData} categories={categories} tags={tags} />
        );
      default:
        return null;
    }
  }

  return (
    <>
      <Navbar />
      <div className="h-[calc(100vh-64px)] bg-gray-50 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-200 flex-shrink-0">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Coffee className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h1 className="text-base font-semibold text-gray-900">
                    Coffee Buddies Setup
                  </h1>
                  <p className="text-xs text-gray-500">
                    Step {currentStep} of {STEPS.length}
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5">
                {STEPS.map((step) => {
                  const isActive = currentStep === step.id;
                  const isCompleted = currentStep > step.id;
                  return (
                    <div
                      key={step.id}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        isCompleted
                          ? "bg-emerald-600"
                          : isActive
                          ? "bg-emerald-600 ring-2 ring-emerald-200"
                          : "bg-gray-300"
                      }`}
                      title={step.name}
                    />
                  );
                })}
              </div>

              <button
                onClick={handleNavigation}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
              >
                Skip
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              {renderStepContent()}
            </div>
          </div>
        </div>

        <div className="bg-white border-t border-gray-200 flex-shrink-0">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex justify-between items-center">
              <button
                onClick={handleBack}
                disabled={currentStep === 1}
                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              {currentStep < STEPS.length ? (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-all"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Complete
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function WelcomeStep() {
  return (
    <div className="text-center py-4">
      <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 rounded-full mb-4">
        <Coffee className="w-7 h-7 text-emerald-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Find Your Coffee Buddies! ☕
      </h2>
      <p className="text-gray-600 mb-6 max-w-xl mx-auto">
        Connect with like-minded people who share your interests and are
        attending the same events.
      </p>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-4 bg-emerald-50 rounded-lg">
          <Heart className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 text-sm mb-1">
            Smart Matching
          </h3>
          <p className="text-xs text-gray-600">
            System matches users based on interests and events
          </p>
        </div>

        <div className="p-4 bg-emerald-50 rounded-lg">
          <Users className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 text-sm mb-1">
            Event Overlap
          </h3>
          <p className="text-xs text-gray-600">
            Find people at your upcoming events
          </p>
        </div>

        <div className="p-4 bg-emerald-50 rounded-lg">
          <Sparkles className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 text-sm mb-1">
            Easy Connections
          </h3>
          <p className="text-xs text-gray-600">
            Chat instantly with your matches
          </p>
        </div>
      </div>
    </div>
  );
}

function CategoriesStep({ categories, selected, onToggle, error }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">
        What types of events interest you?
      </h2>
      <p className="text-sm text-gray-600 mb-4">
        Select at least one category to help us find your matches.
      </p>

      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {categories.map((category) => {
          const isSelected = selected.includes(category.category_id);
          return (
            <div
              key={category.category_id}
              onClick={() => onToggle(category.category_id)}
              className={`cursor-pointer border rounded-lg px-2 py-2 flex items-center gap-2 transition-all ${
                isSelected
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              {isSelected ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <Grid3x3 className="w-4 h-4 text-gray-400 flex-shrink-0" />
              )}
              <span
                className={`text-xs font-medium truncate ${
                  isSelected ? "text-emerald-900" : "text-gray-600"
                }`}
              >
                {category.name}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Selected: {selected.length}{" "}
        {selected.length === 1 ? "category" : "categories"}
      </p>
    </div>
  );
}

function TagsStep({ tags, selected, onToggle, error }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Add tags that describe your interests
      </h2>
      <p className="text-gray-600 mb-6">
        Select at least one tag. These keywords help us find your perfect coffee
        buddies!
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search tags..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {filteredTags.map((tag) => {
          const isSelected = selected.includes(tag.tag_id);
          return (
            <button
              key={tag.tag_id}
              onClick={() => onToggle(tag.tag_id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isSelected
                  ? "bg-emerald-600 text-white ring-2 ring-emerald-200"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              #{tag.name}
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-gray-500">
        Selected: {selected.length} {selected.length === 1 ? "tag" : "tags"}
      </p>
    </div>
  );
}

function BioStep({ value, onChange }) {
  const maxLength = 500;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Tell potential buddies about yourself
      </h2>
      <p className="text-gray-600 mb-6">
        This is optional, but a good bio helps people connect with you!
      </p>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Bio (Optional)
        </label>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., Tech enthusiast passionate about AI and startups. Love attending hackathons and networking events. Always up for coffee and interesting conversations!"
          rows={6}
          maxLength={maxLength}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
        />
        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-gray-500">
            Share your interests, what you're looking for, or fun facts about
            yourself
          </p>
          <p className="text-xs text-gray-500">
            {value.length}/{maxLength}
          </p>
        </div>
      </div>
    </div>
  );
}

function ReviewStep({ formData, categories, tags }) {
  const selectedCategories = categories.filter((c) =>
    formData.category_ids.includes(c.category_id)
  );
  const selectedTags = tags.filter((t) => formData.tag_ids.includes(t.tag_id));

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Review your Coffee Buddies profile
      </h2>
      <p className="text-gray-600 mb-8">
        Make sure everything looks good before we find your perfect matches!
      </p>

      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Interested Categories
          </h3>
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((category) => (
              <span
                key={category.category_id}
                className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium"
              >
                {category.name}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Your Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {selectedTags.map((tag) => (
              <span
                key={tag.tag_id}
                className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        </div>

        {formData.bio && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Bio</h3>
            <p className="text-gray-900 whitespace-pre-wrap">{formData.bio}</p>
          </div>
        )}
      </div>

      <div className="mt-8 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
        <p className="text-sm text-emerald-800">
          <strong>You're all set!</strong> Click "Complete Setup" to start
          finding your coffee buddies!
        </p>
      </div>
    </div>
  );
}
