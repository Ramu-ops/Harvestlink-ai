# 🌾 HarvestLink AI – Fight Food Waste & Hunger

**HarvestLink AI** is an open-source mobile app that connects people with surplus food (homes, restaurants, weddings, farms) to those in need (NGOs, shelters, individuals) — **before it goes to waste**.

Built with **Flutter** + **Firebase** + **on-device AI** (TensorFlow Lite), it automatically analyzes food photos to detect type, estimate quantity, and assess freshness — making sharing faster, safer, and smarter.


## ✨ Key Features

- **Photo → Instant AI Analysis**  
  Upload a photo → AI detects food type, estimates quantity & freshness score (on-device, no internet needed for core features)

- **Real-time Nearby Food Map**  
  See available donations within your area using Google Maps + geolocation

- **Smart Matching & Claims**  
  1-tap claim → optimized pickup route + notifications

- **Impact Tracking**  
  Personal & community dashboard: meals saved, CO₂ reduced, badges earned

- **Safe & Verified**  
  Google Sign-In, ratings, masked contact, photo proof on handover

- **Offline-first** (Firestore caching)  
  Works in low-connectivity areas (very useful in India)

- **Multi-language ready** (Hindi + English planned)

## 🚀 Why This Matters

In India alone:  
- ~40% of food is wasted  
- Millions face hunger daily  
- Wedding & event leftovers often go straight to landfills  

HarvestLink AI helps redirect good food to people who need it — reducing waste and emissions while building community.


## 🛠 Tech Stack

| Category          | Technology                          |
|-------------------|-------------------------------------|
| Frontend          | Flutter 3.27+ (Dart)                |
| State Management  | Provider / Riverpod (recommended)   |
| Backend           | Firebase (Auth, Firestore, Storage) |
| Maps              | google_maps_flutter                 |
| On-device AI      | tflite_flutter + TensorFlow Lite    |
| Location          | geolocator                          |
| Animations        | lottie, fl_chart                    |
| Notifications     | Firebase Cloud Messaging (planned)  |

## 📥 Getting Started (for Developers / Contributors)

### Prerequisites

- Flutter SDK ≥ 3.27
- Dart ≥ 3.4
- Firebase project (free tier is enough for development)
- Android Studio / VS Code
- Google Maps API key (for maps)

