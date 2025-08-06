const { initializeFirebase } = require('../config/database');

class ServiceProvider {
  constructor() {
    this.db = initializeFirebase();
    this.collection = this.db.collection('serviceProviders');
  }

  // Validate phone number format
  validatePhone(contact) {
    const phoneRegex = /^(\+234|0)[789][01]\d{8}$/;
    return phoneRegex.test(contact);
  }

  // Validate service type
  validateServiceType(serviceType) {
    const validTypes = [
      'plumber', 'electrician', 'tailor', 'carpenter', 'driver', 
      'welder', 'gardener', 'painter', 'mechanic', 'cleaner', 
      'cook', 'barber', 'hairdresser', 'photographer', 'tutor', 'other'
    ];
    return validTypes.includes(serviceType.toLowerCase());
  }

  // Create a new service provider
  async create(providerData) {
    const { name, serviceType, location, contact, description } = providerData;

    // Validation
    if (!name || !serviceType || !location || !contact) {
      throw new Error('Missing required fields: name, serviceType, location, contact');
    }

    if (!this.validatePhone(contact)) {
      throw new Error('Invalid Nigerian phone number format');
    }

    if (!this.validateServiceType(serviceType)) {
      throw new Error('Invalid service type');
    }

    const provider = {
      name: name.trim(),
      serviceType: serviceType.toLowerCase().trim(),
      location: location.trim(),
      contact: contact.trim(),
      description: description ? description.trim() : '',
      rating: 0,
      isActive: true,
      registeredAt: new Date(),
      lastActive: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await this.collection.add(provider);
    return { id: docRef.id, ...provider };
  }

  // Find provider by phone number
  async findByContact(contact) {
    const snapshot = await this.collection.where('contact', '==', contact).get();
    if (snapshot.empty) return null;
    
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  // Update existing provider
  async updateProvider(contact, updateData) {
    const provider = await this.findByContact(contact);
    if (!provider) return null;

    const updatedData = {
      ...updateData,
      lastActive: new Date(),
      updatedAt: new Date()
    };

    await this.collection.doc(provider.id).update(updatedData);
    return { id: provider.id, ...provider, ...updatedData };
  }

  // Find providers by service type and location
  async findByServiceAndLocation(serviceType, location) {
    try {
      const snapshot = await this.collection
        .where('serviceType', '==', serviceType.toLowerCase())
        .where('isActive', '==', true)
        .get();

      const providers = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        // Case-insensitive location matching
        if (data.location.toLowerCase().includes(location.toLowerCase())) {
          providers.push({ id: doc.id, ...data });
        }
      });

      return providers;
    } catch (error) {
      console.error('Error finding providers by service and location:', error);
      throw error;
    }
  }

  // Find providers by service type only
  async findByService(serviceType) {
    try {
      const snapshot = await this.collection
        .where('serviceType', '==', serviceType.toLowerCase())
        .where('isActive', '==', true)
        .get();

      const providers = [];
      snapshot.forEach(doc => {
        providers.push({ id: doc.id, ...doc.data() });
      });

      return providers;
    } catch (error) {
      console.error('Error finding providers by service:', error);
      throw error;
    }
  }

  // Update last active timestamp
  async updateLastActive(contact) {
    const provider = await this.findByContact(contact);
    if (!provider) return null;

    await this.collection.doc(provider.id).update({
      lastActive: new Date(),
      updatedAt: new Date()
    });

    return true;
  }

  // Get all active providers (for testing/admin purposes)
  async getAllActive() {
    const snapshot = await this.collection.where('isActive', '==', true).get();
    const providers = [];
    snapshot.forEach(doc => {
      providers.push({ id: doc.id, ...doc.data() });
    });
    return providers;
  }

  // Delete a provider (soft delete by setting isActive to false)
  async deactivateProvider(contact) {
    const provider = await this.findByContact(contact);
    if (!provider) return null;

    await this.collection.doc(provider.id).update({
      isActive: false,
      updatedAt: new Date()
    });

    return true;
  }
}

module.exports = ServiceProvider;
