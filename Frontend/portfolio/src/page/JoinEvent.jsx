import { useState, useEffect } from "react";
import { Link, useSearchParams,useNavigate  } from "react-router-dom";
import { toast } from "sonner";
import apiConfig from "../config/api";

export default function JoinEvent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const eventId = searchParams.get("eventId") || 3;

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contactNumber: "",
    selectedEvent: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingEvent, setFetchingEvent] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setFetchingEvent(true);
        const response = await fetch(`${apiConfig.API_BASE_URL}/events/${eventId}`);
        if (!response.ok) throw new Error("Failed to fetch event");

        const eventData = await response.json();
        setFormData((prev) => ({
          ...prev,
          selectedEvent: eventData.name || `Event ${eventId}`,
        }));
      } catch (error) {
        console.error("Error fetching event:", error);
        toast.error("Failed to load event details");
        setFormData((prev) => ({
          ...prev,
          selectedEvent: "Sports > Football", // Fallback
        }));
      } finally {
        setFetchingEvent(false);
      }
    };

    fetchEventDetails();
  }, [eventId]);

  const validateName = (value) => {
    const trimmed = (value || "").trim();
    if (!trimmed) 
      return "Name is required.";
    if (trimmed.length < 2) 
      return "Name must be at least 2 characters.";
    // allow letters (including accented) and spaces only
    if (!/^[\p{L} ]+$/u.test(trimmed)) 
      return "Name can contain only letters and spaces.";
    return "";
  };

  const validateEmail = (value) => {
    const trimmed = (value || "").trim();
    if (!trimmed)
       return "Email is required.";
    // must end with the domain
    const domainRegex = /^[^\s@]+@informatik\.hs-fulda\.de$/i;
    if (!domainRegex.test(trimmed))
       return "Email must end with @informatik.hs-fulda.de";
    return "";
  };

  const validateContactNumber = (value) => {
    const trimmed = (value || "").trim();
    if (!trimmed) 
      return "Contact number is required.";

    const isValidFormat = /^[\+]?\d+$/;
    if (!isValidFormat.test(trimmed)) {
    return "Contact number can only contain digits or start with a '+'.";
    }

    // Allow +, spaces, -, but count digits only
    const digits = trimmed.replace(/\D/g, "");
    
    if (digits.length < 7 || digits.length > 15) 
      return "Contact number must have 7 to 15 digits.";
    
    return "";
  };

  const validateField = (name, value) => {
    switch (name) {
      case "firstName":
      case "lastName":
        return validateName(value);
      case "email":
        return validateEmail(value);
      case "contactNumber":
        return validateContactNumber(value);
      default:
        return "";
    }
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Validate on change (live validation)
    const err = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: err,
    }));
  };


  const validateAll = () => {
    const newErrors = {};
    newErrors.firstName = validateName(formData.firstName);
    newErrors.lastName = validateName(formData.lastName);
    newErrors.email = validateEmail(formData.email);
    newErrors.contactNumber = validateContactNumber(formData.contactNumber);

    // filter empty strings
    Object.keys(newErrors).forEach((k) => {
      if (!newErrors[k]) delete newErrors[k];
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAll()) {
      toast.error("Please fix the highlighted errors and try again.");
      return;
    }
    setLoading(true);

    try {
      const payload = {
        userId: 1,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.contactNumber,
      };

      const response = await fetch(
        `${apiConfig.API_BASE_URL}/events/${eventId}/participants`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to join event");
      }

      const data = await response.json();
      toast.success("Successfully joined the event!");


      // Redirect after 1 second (to let user see toast)
      setTimeout(() => {
        navigate("/my-events");
      }, 300);

      // Reset form after successful submission
      setFormData((prev) => ({
        firstName: "",
        lastName: "",
        email: "",
        contactNumber: "",
        selectedEvent: prev.selectedEvent,
      }));
      setErrors({});
      // setFormData({
      //   firstName: "",
      //   lastName: "",
      //   email: "",
      //   contactNumber: "",
      //   selectedEvent: formData.selectedEvent,
      // });
    } catch (error) {
      console.error("Error:", error);
      toast.error(error.message || "Failed to join event. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "w-full px-4 py-3 border-2 rounded-lg placeholder-gray-500 focus:outline-none transition-colors";
  const errorClass = (field) =>
    errors[field] ? "border-red-500 bg-gray-800 text-gray-100" : "border-gray-600 bg-gray-700 text-gray-100";

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 pb-10">
       <div className="bg-gray-800 border-b border-gray-700 mb-10">
        <div className="mx-auto px-6 py-4 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-2">
            EventCraft
          </h1>
        </div>
      </div>
      <div className="flex flex-row max-w-3xl mx-auto mb-8 justify-between gap-4">
        <Link
          to="/events-list"
          className="inline-block px-6 py-2 bg-indigo-500 text-white font-semibold rounded-full shadow-md hover:bg-indigo-600 transition"
        >
          ← Back to Events List
        </Link>
        <Link
          to="/my-events"
          className="inline-block px-6 py-2 bg-indigo-500 text-white font-semibold rounded-full shadow-md hover:bg-indigo-600 transition"
        >
          View My Events →
        </Link>
      </div>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-8">
          Join Event
        </h1>

        <div className="bg-gray-800 rounded-2xl p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First Name"
                  required
                  className={`${inputBase} ${errorClass("firstName")}`}
                />
                  {errors.firstName && (
                  <p className="text-sm text-red-400 mt-1">{errors.firstName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last Name"
                  required
                  className={`${inputBase} ${errorClass("lastName")}`}
                  // className="w-full px-4 py-3 border-2 border-gray-600 bg-gray-700 text-gray-100 rounded-lg placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                 {errors.lastName && (
                  <p className="text-sm text-red-400 mt-1">{errors.lastName}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  University Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@informatik.hs-fulda.de"
                  required
                  className={`${inputBase} ${errorClass("email")}`}
                />
                {errors.email && <p className="text-sm text-red-400 mt-1">{errors.email}</p>}

              </div>

              <div>
                <label
                  htmlFor="contactNumber"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Contact Number
                </label>
                <input
                  type="tel"
                  id="contactNumber"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  placeholder="Contact Number"
                  required
                  className={`${inputBase} ${errorClass("contactNumber")}`}
                />
                 {errors.contactNumber && (
                  <p className="text-sm text-red-400 mt-1">{errors.contactNumber}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="selectedEvent"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Selected Event
              </label>
              <input
                type="text"
                id="selectedEvent"
                name="selectedEvent"
                value={formData.selectedEvent}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-600 bg-gray-700 text-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors cursor-not-allowed"
                readOnly
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || fetchingEvent}
                className="w-full py-3 px-4 bg-gray-700 border-2 border-gray-600 text-gray-100 font-semibold rounded-lg hover:bg-gray-600 hover:border-gray-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
