import { useState, useEffect } from "react";
import styles from "./style.module.css"

export function Dropdown() {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [loading, setLoading] = useState({
    countries: false,
    states: false,
    cities: false
  });

  // Fetch countries on component mount
  useEffect(() => {
    const fetchCountries = async () => {
      setLoading(prev => ({ ...prev, countries: true }));
      try {
        const response = await fetch("https://crio-location-selector.onrender.com/countries");
        const data = await response.json();
        setCountries(data);
      } catch (error) {
        console.error("Error fetching countries:", error);
      } finally {
        setLoading(prev => ({ ...prev, countries: false }));
      }
    };

    fetchCountries();
  }, []);

  // Fetch states when country changes
  useEffect(() => {
    if (selectedCountry) {
      const fetchStates = async () => {
        setLoading(prev => ({ ...prev, states: true }));
        try {
          const response = await fetch(`https://crio-location-selector.onrender.com/country=${selectedCountry}/states`);
          const data = await response.json();
          setStates(data);
        } catch (error) {
          console.error("Error fetching states:", error);
        } finally {
          setLoading(prev => ({ ...prev, states: false }));
        }
      };

      fetchStates();
    } else {
      setStates([]);
      setCities([]);
      setSelectedState("");
      setSelectedCity("");
    }
  }, [selectedCountry]);

  // Fetch cities when state changes
  useEffect(() => {
    if (selectedCountry && selectedState) {
      const fetchCities = async () => {
        setLoading(prev => ({ ...prev, cities: true }));
        try {
          const response = await fetch(`https://crio-location-selector.onrender.com/country=${selectedCountry}/state=${selectedState}/cities`);
          const data = await response.json();
          setCities(data);
        } catch (error) {
          console.error("Error fetching cities:", error);
        } finally {
          setLoading(prev => ({ ...prev, cities: false }));
        }
      };

      fetchCities();
    } else {
      setCities([]);
      setSelectedCity("");
    }
  }, [selectedCountry, selectedState]);

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
    setSelectedState("");
    setSelectedCity("");
  };

  const handleStateChange = (e) => {
    setSelectedState(e.target.value);
    setSelectedCity("");
  };

  const handleCityChange = (e) => {
    setSelectedCity(e.target.value);
  };

  const getSelectionText = () => {
    if (selectedCity && selectedState && selectedCountry) {
      return (
        <div className={styles.selectionText}>
          You selected <strong>{selectedCity}</strong>, {selectedState}, {selectedCountry}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Select Location</h1>
      <div className={styles.dropdowns}>
        <select 
          id="country-selector" 
          className={styles.selector} 
          value={selectedCountry}
          onChange={handleCountryChange}
          disabled={loading.countries}
        >
          <option key="select-country" value="">Select Country</option>
          {countries.map((country, index) => (
            <option key={country} value={country}>{country}</option>
          ))}
        </select>

        <select 
          id="state-selector" 
          className={`${styles.selector} ${!selectedCountry ? styles.disabled : ''}`}
          value={selectedState}
          onChange={handleStateChange}
          disabled={!selectedCountry || loading.states}
        >
          <option key="select-state" value="">Select State</option>
          {states.map((state, index) => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>

        <select 
          id="city-selector" 
          className={`${styles.selector} ${!selectedState ? styles.disabled : ''}`}
          value={selectedCity}
          onChange={handleCityChange}
          disabled={!selectedState || loading.cities}
        >
          <option key="select-city" value="">Select City</option>
          {cities.map((city, index) => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>
      {getSelectionText()}
    </div>
  );
}
