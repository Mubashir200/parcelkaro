import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, OnboardingPagination, ProgressHeader } from '@/components';
import { ONBOARDING_SLIDES } from '@/constants/onboarding';
import { useApp } from '@/contexts/AppContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import type { OnboardingSlide } from '@/types/app';

function OnboardingSlideView({
  item,
  isActive,
  width,
  illustrationMaxHeight,
  reducedMotion,
}: {
  item: OnboardingSlide;
  isActive: boolean;
  width: number;
  illustrationMaxHeight: number;
  reducedMotion: boolean;
}) {
  const floatY = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion || !isActive) {
      cancelAnimation(floatY);
      floatY.value = 0;
      return;
    }

    floatY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );

    return () => {
      cancelAnimation(floatY);
    };
  }, [floatY, isActive, reducedMotion]);

  const imageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const illustrationWidth = Math.min(width - Spacing.xxl * 2, 340);
  const illustrationHeight = Math.min(illustrationMaxHeight, illustrationWidth * 0.68);

  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.heroGroup}>
        <Animated.View style={[styles.imageWrap, imageAnimatedStyle]}>
          <Image
            source={item.image}
            style={{
              width: illustrationWidth,
              height: illustrationHeight,
            }}
            resizeMode="contain"
            accessibilityLabel={item.heading}
          />
        </Animated.View>

        <View style={styles.textBlock}>
          <Animated.Text
            key={`title-${item.id}-${isActive ? 'on' : 'off'}`}
            entering={
              reducedMotion || !isActive
                ? undefined
                : FadeInDown.duration(240)
                    .easing(Easing.out(Easing.cubic))
                    .withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })
            }
            style={[
              styles.heading,
              item.accentTone === 'success' && styles.headingSuccess,
            ]}
          >
            {item.heading}
          </Animated.Text>
          <Animated.Text
            key={`desc-${item.id}-${isActive ? 'on' : 'off'}`}
            entering={
              reducedMotion || !isActive
                ? undefined
                : FadeInDown.delay(60)
                    .duration(240)
                    .easing(Easing.out(Easing.cubic))
                    .withInitialValues({ opacity: 0, transform: [{ translateY: 6 }] })
            }
            style={styles.description}
          >
            {item.description}
          </Animated.Text>
        </View>
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const { completeOnboarding } = useApp();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReducedMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReducedMotion(enabled);
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const totalSlides = ONBOARDING_SLIDES.length;
  const activeSlide = ONBOARDING_SLIDES[activeIndex] ?? ONBOARDING_SLIDES[0];
  const isFinal = activeIndex === totalSlides - 1;
  const illustrationMaxHeight = Math.max(180, Math.min(310, height * 0.36));

  const goToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, index));
      setActiveIndex(clamped);
      listRef.current?.scrollToIndex({
        index: clamped,
        animated: !reducedMotion,
      });
    },
    [reducedMotion, totalSlides],
  );

  const handleSkip = useCallback(async () => {
    await completeOnboarding();
    router.replace('/auth');
  }, [completeOnboarding]);

  const handleGoToSignIn = useCallback(async () => {
    await completeOnboarding();
    router.replace('/auth');
  }, [completeOnboarding]);

  const handleGoToSignUp = useCallback(async () => {
    await completeOnboarding();
    router.replace('/auth/signup');
  }, [completeOnboarding]);

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width <= 0) return;
      const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
      if (nextIndex >= 0 && nextIndex < totalSlides) {
        setActiveIndex(nextIndex);
      }
    },
    [totalSlides, width],
  );

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<OnboardingSlide>) => (
      <OnboardingSlideView
        item={item}
        isActive={index === activeIndex}
        width={width}
        illustrationMaxHeight={illustrationMaxHeight}
        reducedMotion={reducedMotion}
      />
    ),
    [activeIndex, illustrationMaxHeight, reducedMotion, width],
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<OnboardingSlide> | null | undefined, index: number) => ({
      length: width,
      offset: width * index,
      index,
    }),
    [width],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ProgressHeader
        currentStep={activeIndex + 1}
        totalSteps={totalSlides}
        showBack={activeIndex > 0}
        onBack={() => goToIndex(activeIndex - 1)}
        rightLabel={!isFinal ? 'Skip' : undefined}
        onRightPress={!isFinal ? () => void handleSkip() : undefined}
        reducedMotion={reducedMotion}
      />

      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        decelerationRate="fast"
        onMomentumScrollEnd={handleMomentumEnd}
        style={styles.list}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={3}
      />

      <View style={styles.footer}>
        <OnboardingPagination
          total={totalSlides}
          activeIndex={activeIndex}
          onSelectIndex={goToIndex}
          reducedMotion={reducedMotion}
        />

        <View style={styles.actions}>
          {isFinal ? (
            <>
              <AppButton
                label="Create Account"
                onPress={() => void handleGoToSignUp()}
                rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
                testID="onboarding-create-account"
              />
              <AppButton
                label="Log In"
                onPress={() => void handleGoToSignIn()}
                variant="outline"
                testID="onboarding-login"
              />
            </>
          ) : (
            <AppButton
              label={activeSlide?.primaryLabel ?? 'Next'}
              onPress={() => goToIndex(activeIndex + 1)}
              rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
              testID="onboarding-next"
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    flex: 1,
  },
  slide: {
    flex: 1,
    paddingHorizontal: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGroup: {
    width: '100%',
    maxWidth: 460,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  imageWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    gap: Spacing.sm,
  },
  heading: {
    ...Typography.display,
    color: Colors.mainText,
    textAlign: 'center',
  },
  headingSuccess: {
    color: Colors.mainText,
  },
  description: {
    ...Typography.body,
    color: Colors.secondaryText,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 23,
  },
  footer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  actions: {
    gap: Spacing.md,
  },
});
