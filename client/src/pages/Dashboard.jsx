/**
 * Dashboard Page
 * Shows the user's Time Credit balance and the full services feed.
 */

import React, { useState, useEffect, useCallback } from 'react';
import ServiceCard from '../components/ServiceCard';
import TradeModal from '../components/TradeModal';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Reveal, CountUp, T } from '../components/ui';

const CATEGORIES = ['All', 'Coding', 'Design', 'Music', 'Writing', 'Tutoring', 'Repairs', 'Cooking', 'Fitness', 'Language', 'Other'];

export default function Dashboard() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const params = activeCategory !== 'All' ? { category: activeCategory } : {};
      const { data } = await api.get('/services', { params });
      setServices(data.services);
    } catch {
      toast.error('Could not load services');
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  const handleTradeSuccess = () => fetchServices();

  const filteredServices = services.filter(service => {
    const query = searchQuery.toLowerCase();
    return service.title.toLowerCase().includes(query) || service.description.toLowerCase().includes(query);
  });

  return (
    <div className="page dashboard-page">
      {/* Balance hero */}
      <Reveal>
        <section className="balance-hero">
          <div className="balance-hero-inner">
            <h1 className="balance-hero-greeting">Hi, {user?.name?.split(' ')[0]} 👋</h1>
            <div
              className="balance-hero-card cursor-target"
              style={{ transition: 'transform .3s ease, box-shadow .3s ease' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = `0 16px 40px rgba(196, 92, 26, 0.18)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              <div className="bhc-label">Time Credit Balance</div>
              <div className="bhc-amount">
                <span className="bhc-num"><CountUp value={user?.timeBalance ?? 0} /></span>
                <span className="bhc-icon">⏱</span>
              </div>
              <div className="bhc-sub">1 credit = 1 hour of skilled work</div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Service feed */}
      <section className="feed-section">
        <div className="feed-header">
          <h2 className="feed-title">Available Services</h2>
          <span className="feed-count">{filteredServices.length} listing{filteredServices.length !== 1 ? 's' : ''}</span>
        </div>
        {/* Search bar */}
        <div className="search-bar-wrapper">
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-bar-input cursor-target"
          />
          <span className="search-bar-icon">🔎</span>
        </div>
        {/* Category filter pills */}
        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill cursor-target ${activeCategory === cat ? 'pill--active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <p>No services found.</p>
            <a href="/post-service" className="btn-primary cursor-target">Be the first to offer one →</a>
          </div>
        ) : (
          <div className="services-grid">
            {filteredServices.map((service, idx) => (
              <Reveal key={service._id} delay={(idx % 6) * 0.05}>
                <ServiceCard
                  service={service}
                  onTrade={setSelectedService}
                  currentUserId={user?._id}
                />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {selectedService && (
        <TradeModal
          service={selectedService}
          onClose={() => setSelectedService(null)}
          onSuccess={handleTradeSuccess}
        />
      )}
    </div>
  );
}