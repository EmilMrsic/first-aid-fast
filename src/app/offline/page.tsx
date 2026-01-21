'use client';

import { Phone, Heart, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Critical offline guidance - always available
const offlineGuidance = [
  {
    title: 'Severe Bleeding',
    icon: '🩸',
    color: 'bg-red-100 text-red-700',
    steps: [
      'Call 911 immediately',
      'Apply direct pressure with clean cloth',
      'Keep pressing - don\'t remove cloth if blood soaks through',
      'Elevate limb above heart if possible',
    ],
  },
  {
    title: 'Not Breathing / CPR',
    icon: '💨',
    color: 'bg-blue-100 text-blue-700',
    steps: [
      'Call 911 immediately',
      'Begin CPR: 30 chest compressions',
      'Push hard and fast (100-120/min) in center of chest',
      '2 rescue breaths after every 30 compressions',
      'Continue until help arrives',
    ],
  },
  {
    title: 'Choking (Adult)',
    icon: '🚫',
    color: 'bg-orange-100 text-orange-700',
    steps: [
      'Ask "Are you choking?" - if they can\'t speak, act immediately',
      'Stand behind person, wrap arms around waist',
      'Make fist above navel, grasp with other hand',
      'Thrust inward and upward sharply',
      'Repeat until object clears or person becomes unconscious',
    ],
  },
  {
    title: 'Burns',
    icon: '🔥',
    color: 'bg-yellow-100 text-yellow-700',
    steps: [
      'Cool under cool (not cold) running water for 10-20 minutes',
      'Don\'t use ice, butter, or creams',
      'Remove jewelry and tight clothing near burn',
      'Cover loosely with clean, non-stick bandage',
      'Seek help for large burns or burns on face/hands/genitals',
    ],
  },
  {
    title: 'Heart Attack Signs',
    icon: '❤️',
    color: 'bg-pink-100 text-pink-700',
    steps: [
      'Chest discomfort, pressure, or pain',
      'Pain in arms, back, neck, jaw, or stomach',
      'Shortness of breath, cold sweat, nausea',
      'Call 911 immediately - don\'t drive yourself',
      'Chew aspirin if not allergic (325mg or 4 baby aspirin)',
    ],
  },
  {
    title: 'Stroke Signs (FAST)',
    icon: '🧠',
    color: 'bg-purple-100 text-purple-700',
    steps: [
      'Face drooping - ask them to smile',
      'Arm weakness - ask them to raise both arms',
      'Speech difficulty - ask them to repeat a simple phrase',
      'Time to call 911 - note when symptoms started',
      'Don\'t give food or water',
    ],
  },
];

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-blue-50 p-4 safe-area-inset">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full mb-4">
          <WifiOff className="w-4 h-4" />
          <span className="font-medium">You&apos;re Offline</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Emergency Guidance</h1>
        <p className="text-gray-600 mt-1">Critical first aid steps - always available offline</p>
      </div>

      {/* Emergency Calls */}
      <div className="space-y-3 mb-6">
        <a
          href="tel:911"
          className="flex items-center justify-center gap-3 w-full bg-red-600 hover:bg-red-700 text-white text-center py-4 rounded-xl font-bold text-lg shadow-lg shadow-red-200 transition-all"
        >
          <Phone className="w-5 h-5" />
          Call 911 - Emergency
        </a>

        <a
          href="tel:18002221222"
          className="flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 text-white text-center py-3 rounded-xl font-medium transition-all"
        >
          <AlertTriangle className="w-4 h-4" />
          Poison Control: 1-800-222-1222
        </a>
      </div>

      {/* Important Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <p className="text-sm text-blue-800 text-center">
          <strong>Phone calls work even when offline.</strong> Stay calm, call for help, and follow these basic steps while waiting for emergency responders.
        </p>
      </div>

      {/* Offline Guidance Cards */}
      <div className="space-y-4">
        {offlineGuidance.map((guide) => (
          <Card key={guide.title} className="overflow-hidden">
            <CardHeader className={`pb-2 ${guide.color}`}>
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="text-xl">{guide.icon}</span>
                {guide.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                {guide.steps.map((step, i) => (
                  <li key={i} className="text-sm leading-relaxed">{step}</li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reconnect Notice */}
      <div className="mt-8 text-center">
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="gap-2"
        >
          <Wifi className="w-4 h-4" />
          Try to Reconnect
        </Button>
        <p className="text-xs text-gray-500 mt-2">
          Full AI-powered features available when online
        </p>
      </div>

      {/* Branding */}
      <div className="mt-8 pb-4 text-center text-gray-400">
        <Heart className="w-5 h-5 inline mr-1" />
        <span className="text-sm">First Aid Fast - Your Emergency Companion</span>
      </div>
    </div>
  );
}
