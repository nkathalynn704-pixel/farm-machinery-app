import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import InfoCard, { BulletList } from '../components/InfoCard';

export default function ResultScreen({ data, imageUri, onBack }) {
  if (!data) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Image source={{ uri: imageUri }} style={styles.image} />

        <Text style={styles.machineName}>{data.machine_name}</Text>
        {data.confidence ? (
          <Text style={styles.confidence}>Confidence: {data.confidence}</Text>
        ) : null}

        <InfoCard icon="🎯" title="Purpose">
          <Text style={styles.paragraph}>{data.purpose}</Text>
        </InfoCard>

        <InfoCard icon="🌾" title="Suitable Crops">
          <BulletList items={data.suitable_crops} />
        </InfoCard>

        <InfoCard icon="📏" title="Suitable Farm Sizes">
          <Text style={styles.paragraph}>{data.suitable_farm_sizes}</Text>
        </InfoCard>

        <InfoCard icon="✅" title="Advantages">
          <BulletList items={data.advantages} />
        </InfoCard>

        <InfoCard icon="🔧" title="Maintenance Tips">
          <BulletList items={data.maintenance_tips} />
        </InfoCard>

        <InfoCard icon="⚠️" title="Safety Precautions">
          <BulletList items={data.safety_precautions} />
        </InfoCard>

        {data.notes ? (
          <InfoCard icon="📝" title="Notes">
            <Text style={styles.paragraph}>{data.notes}</Text>
          </InfoCard>
        ) : null}

        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>Scan Another Machine</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f2' },
  scroll: { padding: 20 },
  image: { width: '100%', height: 200, borderRadius: 14, marginBottom: 16 },
  machineName: { fontSize: 24, fontWeight: '800', color: '#2d5a27', textAlign: 'center' },
  confidence: { textAlign: 'center', color: '#777', marginBottom: 16, fontSize: 12 },
  paragraph: { fontSize: 14, color: '#333', lineHeight: 20 },
  backButton: {
    backgroundColor: '#2d5a27',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  backButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
