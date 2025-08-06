// LocalConnect Professional Backend with Firebase Firestore
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { initializeFirebase } = require('../config/database');
const ServiceProvider = require('../models/ServiceProvider');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Firebase
initializeFirebase();

// Initialize ServiceProvider instance
const serviceProvider = new ServiceProvider();

// Helper function to parse service requests
const parseServiceRequest = (message) => {
  const lowerMessage = message.toLowerCase();
  const serviceTypes = ['plumber', 'electrician', 'tailor', 'carpenter', 'driver', 'welder', 'gardener', 'painter', 'mechanic', 'cleaner', 'cook', 'barber', 'hairdresser', 'photographer', 'tutor'];
  
  let serviceType = null;
  let location = null;
  
  // Find service type
  for (const service of serviceTypes) {
    if (lowerMessage.includes(service)) {
      serviceType = service;
      break;
    }
  }
  
  // Extract location (common Ilorin areas)
  const locations = ['gra', 'tanke', 'sawmill', 'offa road', 'sango', 'challenge', 'adewole', 'fate road', 'unity road', 'post office', 'maraba', 'amilegbe', 'oke odo', 'surulere'];
  for (const loc of locations) {
    if (lowerMessage.includes(loc)) {
      location = loc;
      break;
    }
  }
  
  return { serviceType, location };
};

// Helper function to parse provider registration
const parseProviderRegistration = (message) => {
  const lowerMessage = message.toLowerCase().replace('available:', '').trim();
  const parts = lowerMessage.split(',').map(p => p.trim());
  
  let name = null;
  let serviceType = null;
  let location = null;
  let contact = null;
  let description = null;
  
  // Extract phone number
  const phoneMatch = lowerMessage.match(/(\+234|0)[789][01]\d{8}/);
  if (phoneMatch) {
    contact = phoneMatch[0];
  }
  
  // Extract service type
  const serviceTypes = ['plumber', 'electrician', 'tailor', 'carpenter', 'driver', 'welder', 'gardener', 'painter', 'mechanic', 'cleaner', 'cook', 'barber', 'hairdresser', 'photographer', 'tutor'];
  for (const service of serviceTypes) {
    if (lowerMessage.includes(service)) {
      serviceType = service;
      break;
    }
  }
  
  // Extract location
  const locations = ['gra', 'tanke', 'sawmill', 'offa road', 'sango', 'challenge', 'adewole', 'fate road', 'unity road', 'post office', 'maraba', 'amilegbe', 'oke odo', 'surulere'];
  for (const loc of locations) {
    if (lowerMessage.includes(loc)) {
      location = loc;
      break;
    }
  }
  
  // Extract name (first part if available)
  if (parts.length > 0 && !parts[0].includes(serviceType) && !parts[0].includes(contact)) {
    name = parts[0];
  } else {
    name = `${serviceType} Provider`;
  }
  
  return { name, serviceType, location, contact, description };
};

// --- MAIN API ENDPOINT FOR SERVICE MATCHING ---
app.post('/api/match-service', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ 
        reply: "No message provided.",
        error: "MISSING_MESSAGE"
      });
    }

    const lowerMessage = message.toLowerCase();
    let responseMessage = "I'm sorry, I couldn't understand your request. Please try 'Need [service] in [location]' or 'Available: [service] [name], [location], [phone]'.";

    // Handle "Need" requests - Find service providers
    if (lowerMessage.includes('need')) {
      const { serviceType, location } = parseServiceRequest(message);
      
      if (!serviceType) {
        return res.json({ 
          reply: "Please specify a service type (e.g., plumber, electrician, tailor, carpenter, driver, etc.)"
        });
      }

      let foundProviders = [];

      // Try exact service + location match first
      if (location) {
        foundProviders = await serviceProvider.findByServiceAndLocation(serviceType, location);
      }
      
      // If no exact match, try service only
      if (foundProviders.length === 0) {
        foundProviders = await serviceProvider.findByService(serviceType);
        if (foundProviders.length > 0 && location) {
          responseMessage = `No exact match for ${location}, but here are available ${serviceType}s:\n`;
        }
      }

      if (foundProviders.length > 0) {
        if (!responseMessage.startsWith("No exact match")) {
          responseMessage = `Found ${foundProviders.length} ${serviceType}(s)${location ? ` in ${location}` : ''}:\n`;
        }
        
        foundProviders.forEach(provider => {
          responseMessage += `- ${provider.name} (${provider.serviceType}) in ${provider.location}: ${provider.contact}\n`;
          if (provider.description) {
            responseMessage += `  📝 ${provider.description}\n`;
          }
        });
        
        responseMessage += "\n💡 Contact them directly via phone or WhatsApp!";
      } else {
        responseMessage = `Sorry, no ${serviceType}s found${location ? ` in ${location}` : ''}. Try a different location or check back later.`;
      }
    }
    
    // Handle "Available" requests - Register new service providers
    else if (lowerMessage.includes('available:')) {
      const { name, serviceType, location, contact, description } = parseProviderRegistration(message);
      
      if (!serviceType || !contact) {
        return res.json({ 
          reply: "To register, please include: service type, phone number, and location.\nExample: 'Available: John, plumber, Tanke, 08012345678'"
        });
      }
      
      // Check if provider already exists
      const existingProvider = await serviceProvider.findByContact(contact);
      
      if (existingProvider) {
        // Update existing provider
        const updatedProvider = await serviceProvider.updateProvider(contact, {
          name: name || existingProvider.name,
          serviceType,
          location: location || existingProvider.location,
          description: description || existingProvider.description,
          isActive: true
        });
        
        responseMessage = `✅ Your profile has been updated!\n${updatedProvider.name} - ${updatedProvider.serviceType} in ${updatedProvider.location}\nYou're now active and visible to customers.`;
      } else {
        // Create new provider
        const newProvider = await serviceProvider.create({
          name: name || `${serviceType} Provider`,
          serviceType,
          location: location || 'Ilorin',
          contact,
          description
        });
        
        responseMessage = `🎉 Welcome to LocalConnect!\n${newProvider.name} - ${newProvider.serviceType} in ${newProvider.location}\nYour service is now listed and customers can find you!`;
      }
    }

    res.json({ reply: responseMessage });
    
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ 
      reply: "Sorry, there was a technical issue. Please try again later.",
      error: "INTERNAL_ERROR"
    });
  }
});

// Export the app for Vercel serverless deployment
module.exports = app;

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}/api/match-service`);
});
