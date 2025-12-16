import { motion } from 'framer-motion';
import { Map, Search, Star } from 'lucide-react';

const About = () => {
  const features = [
    {
      icon: <Search className="w-8 h-8 text-blue-500" />,
      title: 'Smart Search',
      description: 'Find the perfect destinations based on your location preferences.',
    },
    {
      icon: <Map className="w-8 h-8 text-blue-500" />,
      title: 'Interactive Maps',
      description: 'Explore locations with our interactive maps and route planning.',
    },
    {
      icon: <Star className="w-8 h-8 text-blue-500" />,
      title: 'User Reviews',
      description: 'Read authentic reviews and ratings from fellow travelers.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-bold mb-4"
          >
            About Explore360
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl"
          >
            Helping travelers explore best tourist destinations with maps, routes and recommendations.
          </motion.p>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className="bg-white rounded-lg p-6 shadow-lg"
            >
              <div className="flex flex-col items-center text-center">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mission Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold mb-8">Our Mission</h2>
            <p className="text-gray-600 text-lg max-w-3xl mx-auto">
              At Explore360, we're passionate about making travel discovery easier and more enjoyable.
              Our platform helps travelers find the perfect destinations, plan their routes, and make
              the most of their adventures. Whether you're a seasoned traveler or planning your first
              trip, we're here to guide you every step of the way.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default About;