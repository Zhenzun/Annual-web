import React from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons'; // <-- 1. IMPORT IONICONS

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'default' | 'outline' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
}

export function Button({ 
  title, 
  onPress, 
  variant = 'default', 
  size = 'md',
  disabled = false,
  icon,
  loading = false
}: ButtonProps) {
  
  // 2. Kumpulkan semua style yang relevan
  const containerStyle = [
    styles.button,
    styles[size],
    variant !== 'default' && styles[variant], // Terapkan style varian jika bukan default
    (disabled || loading) && styles.disabled,
  ];

  const textStyle = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
  ];
  
  const iconColor = styles[`${variant}Text`].color;
  const activityIndicatorColor = variant === 'default' ? '#fff' : '#06B6D4';

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator color={activityIndicatorColor} />;
    }
    return (
      <>
        {icon && <Ionicons name={icon} size={size === 'sm' ? 14 : 16} color={iconColor} style={{ marginRight: 8 }} />}
        <Text style={textStyle}>{title}</Text>
      </>
    );
  };

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={disabled || loading} // 3. Gabungkan kondisi disabled
    >
      {variant === 'default' ? (
        <LinearGradient
          colors={['#06B6D4', '#2563EB']}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {renderContent()}
        </LinearGradient>
      ) : (
        renderContent()
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexDirection: 'row', // Untuk menampung icon dan text
  },
  gradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  // Varian Styles
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  destructive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  // Size Styles
  sm: {
    height: 36,
    paddingHorizontal: 16,
  },
  md: {
    height: 44,
    paddingHorizontal: 20,
  },
  lg: {
    height: 52,
    paddingHorizontal: 24,
  },
  disabled: {
    opacity: 0.7,
  },
  // Text Styles
  text: {
    fontWeight: '600',
  },
  defaultText: {
    color: '#fff',
  },
  outlineText: {
    color: '#334155',
  },
  destructiveText: {
    color: '#fff',
  },
  smText: {
    fontSize: 14,
  },
  mdText: {
    fontSize: 16,
  },
  lgText: {
    fontSize: 18,
  },
});

