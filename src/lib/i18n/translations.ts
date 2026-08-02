/**
 * Static UI translations — English, French
 *
 * Structure: { [locale]: { [key]: string } }
 * Keys use dot notation as a single string (no nested objects).
 * Missing keys always fall back to 'en'.
 *
 * @module lib/i18n/translations
 */

export type Locale = 'en' | 'fr' | 'ar';

export type TranslationKey =
  // ── Navigation ──────────────────────────────────────────────
  | 'nav.home'
  | 'nav.workouts'
  | 'nav.foods'
  | 'nav.profile'
  | 'nav.settings'
  | 'nav.coach'
  | 'nav.intelligence'
  | 'nav.community'
  // ── Common ──────────────────────────────────────────────────
  | 'common.save'
  | 'common.cancel'
  | 'common.loading'
  | 'common.error'
  | 'common.success'
  | 'common.back'
  | 'common.confirm'
  | 'common.delete'
  | 'common.edit'
  | 'common.add'
  | 'common.done'
  | 'common.search'
  | 'common.filter'
  | 'common.today'
  | 'common.yesterday'
  | 'common.week'
  | 'common.month'
  | 'common.year'
  | 'common.noData'
  | 'common.retry'
  // ── Settings ────────────────────────────────────────────────
  | 'settings.title'
  | 'settings.subtitle'
  | 'settings.tab.appearance'
  | 'settings.tab.account'
  | 'settings.tab.privacy'
  | 'settings.tab.notifications'
  | 'settings.language.title'
  | 'settings.language.description'
  | 'settings.language.en'
  | 'settings.language.fr'
  | 'settings.language.saved'
  | 'settings.units.title'
  | 'settings.units.metric'
  | 'settings.units.imperial'
  | 'settings.theme.title'
  | 'settings.notifications.title'
  | 'settings.notifications.push'
  | 'settings.notifications.email'
  | 'settings.account.title'
  | 'settings.account.signOut'
  | 'settings.account.deleteAccount'
  | 'settings.account.biometric'
  | 'settings.privacy.title'
  | 'settings.privacy.ironCoach'
  | 'settings.privacy.dataRetention'
  | 'settings.security.title'
  | 'settings.security.description'
  | 'settings.security.biometric'
  | 'settings.security.biometricDesc'
  | 'settings.security.biometricEnabled'
  | 'settings.security.biometricDisabled'
  | 'settings.security.biometricFailed'
  | 'settings.security.biometricNotSupported'
  | 'settings.security.twoFactor'
  | 'settings.security.twoFactorDesc'
  | 'settings.security.twoFactorComingSoon'
  | 'settings.security.enable'
  | 'settings.account.dangerZone'
  | 'settings.account.dangerDesc'
  | 'settings.account.deleteDialogTitle'
  | 'settings.account.deleteDialogDesc'
  | 'settings.account.deleteItem1'
  | 'settings.account.deleteItem2'
  | 'settings.account.deleteItem3'
  | 'settings.account.enterPassword'
  | 'settings.account.passwordPlaceholder'
  | 'settings.account.typeToConfirm'
  | 'settings.account.typeExactly'
  | 'settings.account.confirmDelete'
  | 'settings.account.deleteConfirmError'
  | 'settings.account.deleteSuccess'
  | 'settings.privacy.ironCoachData'
  | 'settings.privacy.ironCoachDesc'
  | 'settings.privacy.allowAnalysis'
  | 'settings.privacy.allowAnalysisDesc'
  | 'settings.dataManagement.title'
  | 'settings.dataManagement.export'
  | 'settings.dataManagement.exportDesc'
  | 'settings.dataManagement.requestExport'
  | 'settings.notifications.masterSwitch'
  | 'settings.notifications.masterSwitchDesc'
  | 'settings.notifications.sound'
  | 'settings.notifications.soundDesc'
  | 'settings.reminders.title'
  | 'settings.reminders.description'
  | 'settings.reminders.workout'
  | 'settings.reminders.workoutDesc'
  | 'settings.reminders.meal'
  | 'settings.reminders.mealDesc'
  | 'settings.reminders.hydration'
  | 'settings.reminders.hydrationDesc'
  | 'settings.reminders.streakProtection'
  | 'settings.reminders.streakProtectionDesc'
  | 'settings.reminders.experiment'
  | 'settings.reminders.experimentDesc'
  | 'settings.insights.title'
  | 'settings.insights.description'
  | 'settings.insights.dailySummary'
  | 'settings.insights.dailySummaryDesc'
  | 'settings.insights.premium'
  | 'settings.insights.premiumDesc'
  | 'settings.notifications.pushEnabled'
  | 'settings.notifications.pushEnabledDesc'
  | 'settings.notifications.enabled'
  | 'settings.notifications.disabled'
  | 'settings.notifications.saved'
  | 'settings.notifications.emailDigest'
  | 'settings.notifications.emailDigestDesc'
  | 'settings.notifications.emailNone'
  | 'settings.notifications.emailDaily'
  | 'settings.notifications.emailWeekly'
  | 'settings.insights.achievements'
  | 'settings.insights.achievementsDesc'
  | 'settings.insights.coachInsights'
  | 'settings.insights.coachInsightsDesc'
  | 'settings.insights.motivational'
  | 'settings.insights.motivationalDesc'
  | 'settings.frequency.title'
  | 'settings.frequency.description'
  | 'settings.frequency.maxDaily'
  | 'settings.frequency.maxDailyDesc'
  | 'settings.frequency.quietHours'
  | 'settings.frequency.quietHoursDesc'
  | 'appearance.theme.title'
  | 'appearance.theme.description'
  | 'appearance.theme.keepThis'
  | 'appearance.theme.revert'
  | 'appearance.theme.session'
  | 'appearance.theme.save'
  | 'appearance.theme.theme'
  | 'appearance.theme.customThemes'
  | 'appearance.theme.saveTheme'
  | 'theme.light.name'
  | 'theme.light.description'
  | 'theme.dark.name'
  | 'theme.dark.description'
  | 'theme.gymbro.name'
  | 'theme.gymbro.description'
  | 'theme.gymgirl.name'
  | 'theme.gymgirl.description'
  // ── Dialogs ──────────────────────────────────────────────────
  | 'dialog.deleteAccount.title'
  | 'dialog.deleteAccount.description'
  | 'dialog.deleteAccount.confirm'
  | 'dialog.deleteAccount.cancel'
  | 'dialog.deleteAccount.deleting'
  // ── Toast Messages ───────────────────────────────────────────
  | 'toast.theme.saved'
  | 'toast.signOut.error'
  | 'toast.deleteAccount.success'
  | 'toast.deleteAccount.error'
  // ── Home / Dashboard ────────────────────────────────────────
  | 'home.greeting.morning'
  | 'home.greeting.afternoon'
  | 'home.greeting.evening'
  | 'home.calories.consumed'
  | 'home.calories.remaining'
  | 'home.calories.burned'
  | 'home.macros.protein'
  | 'home.macros.carbs'
  | 'home.macros.fat'
  | 'home.workouts.thisWeek'
  | 'home.workouts.noWorkouts'
  | 'home.streak.label'
  | 'home.streak.days'
  // ── Foods ───────────────────────────────────────────────────
  | 'foods.title'
  | 'foods.search.placeholder'
  | 'foods.add.title'
  | 'foods.log.breakfast'
  | 'foods.log.lunch'
  | 'foods.log.dinner'
  | 'foods.log.snack'
  | 'foods.barcode.scan'
  | 'foods.photo.analyze'
  | 'foods.noResults'
  | 'foods.calories'
  | 'foods.protein'
  | 'foods.carbs'
  | 'foods.fat'
  | 'foods.fiber'
  | 'foods.sugar'
  | 'foods.sodium'
  | 'foods.per100g'
  | 'foods.serving'
  | 'foods.supplements'
  | 'foods.hydration'
  | 'foods.dailyGoal'
  | 'foods.weeklyHistory'
  | 'foods.tapForHistory'
  | 'foods.viewingHistory'
  | 'foods.noHistory'
  | 'foods.now'
  | 'foods.selected'
  | 'foods.kcal'
  | 'foods.noLogs'
  | 'foods.caloriesLeft'
  | 'foods.overTarget'
  | 'foods.carbohydrates'
  | 'foods.addFood'
  | 'foods.quickAdd'
  | 'foods.noFoodsLogged'
  | 'foods.tapToAdd'
  | 'foods.undoLast'
  | 'foods.clearAll'
  | 'foods.glass'
  | 'foods.bottle'
  | 'foods.large'
  | 'foods.goal'
  | 'foods.insight.overTarget'
  | 'foods.insight.proteinOnTrack'
  | 'foods.insight.addProtein'
  | 'foods.insight.keepLogging'
  | 'foods.tomorrow'
  | 'foods.remaining'
  | 'foods.viewThisDay'
  | 'foods.addTo'
  | 'foods.searchFoods'
  | 'foods.searchSupplements'
  | 'foods.scanFood'
  | 'foods.searching'
  | 'foods.loadingMore'
  | 'foods.loadMore'
  | 'foods.noItemsFound'
  | 'foods.tryDifferentSearch'
  | 'foods.generic'
  | 'foods.addingTo'
  | 'foods.amount'
  | 'foods.typicalServing'
  | 'foods.nutritionPreview'
  | 'foods.adding'
  | 'foods.addQuantity'
  | 'foods.postWorkoutRecovery'
  | 'foods.supportTraining'
  | 'foods.recoveryAdvice'
  | 'foods.supplementUpdated'
  | 'foods.supplementLogged'
  | 'foods.supplementRemoved'
  | 'foods.cannotAddUnidentified'
  | 'foods.cannotAddUnidentifiedDesc'
  | 'foods.unknownFood'
  | 'foods.unknownSupplement'
  | 'foods.perServing'
  | 'foods.item'
  | 'foods.items'
  // ── Workouts ────────────────────────────────────────────────
  | 'workouts.title'
  | 'workouts.add'
  | 'workouts.start'
  | 'workouts.startWorkout'
  | 'workouts.chooseActivity'
  | 'workouts.greatWorkout'
  | 'workouts.activityCompleted'
  | 'workouts.movingTime'
  | 'workouts.elevationGain'
  | 'workouts.currentPace'
  | 'workouts.lastKm'
  | 'workouts.avgSpeed'
  | 'workouts.showLess'
  | 'workouts.moreMetrics'
  | 'workouts.resume'
  | 'workouts.pause'
  | 'workouts.share'
  | 'workouts.saving'
  | 'workouts.importGPX'
  | 'workouts.locationDenied'
  | 'workouts.gpsError'
  | 'workouts.online'
  | 'workouts.offline'
  | 'workouts.syncing'
  | 'workouts.history'
  | 'workouts.noWorkouts'
  | 'workouts.duration'
  | 'workouts.distance'
  | 'workouts.calories'
  | 'workouts.pace'
  | 'workouts.heartRate'
  | 'workouts.type.running'
  | 'workouts.type.cycling'
  | 'workouts.type.swimming'
  | 'workouts.type.strength'
  | 'workouts.type.walking'
  | 'workouts.type.yoga'
  | 'workouts.type.other'
  | 'workouts.type.hike'
  | 'workouts.type.ride'
  | 'workouts.recent'
  | 'workouts.complete'
  | 'workouts.paused'
  | 'workouts.laps'
  | 'workouts.lap'
  | 'workouts.save'
  | 'workouts.discard'
  | 'workouts.exportGPX'
  | 'workouts.notes'
  | 'workouts.notesPlaceholder'
  | 'workouts.howDidItFeel'
  | 'workouts.photos'
  | 'workouts.addPhoto'
  | 'workouts.noPhotos'
  | 'workouts.hrMonitor'
  | 'workouts.hrTapToPair'
  | 'workouts.hrConnecting'
  | 'workouts.hrDisconnect'
  | 'workouts.avgPace'
  | 'workouts.selectActivity'
  | 'workouts.selectActivityFirst'
  | 'workouts.startFirst'
  | 'workouts.min'
  | 'workouts.max'
  | 'workouts.avg'
  | 'workouts.bpm'
  | 'workouts.km'
  | 'workouts.pr'
  | 'workouts.hrZone.recovery'
  | 'workouts.hrZone.endurance'
  | 'workouts.hrZone.tempo'
  | 'workouts.hrZone.threshold'
  | 'workouts.hrZone.vo2max'
  | 'workouts.activity.run'
  | 'workouts.activity.cycle'
  | 'workouts.activity.walk'
  | 'workouts.activity.hike'
  | 'workouts.activity.swim'
  | 'workouts.activity.other'
  | 'workouts.route'
  | 'workouts.bestPace'
  | 'workouts.maxSpeed'
  | 'workouts.elevationLoss'
  | 'workouts.trainingLoad'
  | 'workouts.device'
  | 'workouts.personalRecord'
  | 'workouts.rating'
  | 'workouts.close'
  | 'workouts.cameraUnavailable'
  | 'workouts.startingCamera'
  | 'workouts.processing'
  | 'workouts.uploadPhoto'
  | 'workouts.limitReached'
  | 'workouts.maxPhotosAllowed'
  | 'workouts.addPhotosReminder'
  | 'workouts.offlineSaveMsg'
  | 'workouts.savingWorkout'
  | 'workouts.workoutSaved'
  | 'workouts.savedOffline'
  | 'workouts.workoutFallback'
  | 'workouts.today'
  | 'workouts.yesterday'
  | 'workouts.justNow'
  | 'workouts.minutesAgo'
  | 'workouts.hoursAgo'
  | 'workouts.daysAgo'
  | 'workouts.unknownDate'
  | 'workouts.invalidDate'
  | 'workouts.greeting.morning1'
  | 'workouts.greeting.morning2'
  | 'workouts.greeting.afternoon1'
  | 'workouts.greeting.afternoon2'
  | 'workouts.greeting.evening1'
  | 'workouts.greeting.evening2'
  | 'workouts.greeting.night1'
  | 'workouts.greeting.night2'
  | 'workouts.timeOfDay.morning'
  | 'workouts.timeOfDay.afternoon'
  | 'workouts.timeOfDay.evening'
  | 'workouts.timeOfDay.night'
  | 'workouts.kcal'
  | 'workouts.photoSaved'
  | 'workouts.photoAlt'
  // ── Profile ─────────────────────────────────────────────────
  | 'profile.title'
  | 'profile.edit'
  | 'profile.goal'
  | 'profile.weight'
  | 'profile.height'
  | 'profile.age'
  | 'profile.sex'
  | 'profile.activityLevel'
  | 'profile.goal.fat_loss'
  | 'profile.goal.muscle_gain'
  | 'profile.goal.recomposition'
  | 'profile.goal.maintenance'
  | 'profile.goal.performance'
  | 'profile.activity.sedentary'
  | 'profile.activity.light'
  | 'profile.activity.moderate'
  | 'profile.activity.active'
  | 'profile.activity.very_active'
  // ── Iron Coach ──────────────────────────────────────────────
  | 'coach.title'
  | 'coach.placeholder'
  | 'coach.send'
  | 'coach.thinking'
  | 'coach.error'
  | 'coach.welcome'
  | 'coach.menu'
  | 'coach.clearChat'
  | 'coach.clearing'
  | 'coach.clearConfirm'
  | 'coach.freshStart'
  | 'coach.offlineAI'
  | 'coach.download'
  | 'coach.pause'
  | 'coach.resume'
  | 'coach.cancel'
  | 'coach.stopGenerating'
  | 'coach.fitnessFriend'
  | 'coach.remembersEverything'
  | 'coach.loadingHistory'
  | 'coach.welcomeNew'
  | 'coach.deleteHistory'
  | 'coach.updateWeeklyPlan'
  | 'coach.deleteHistoryMsg'
  | 'coach.updatePlanMsg'
  | 'coach.delete'
  | 'coach.updatePlan'
  | 'coach.wipedClean'
  | 'coach.mostlyWiped'
  // ── Offline / Sync ──────────────────────────────────────────
  | 'offline.title'
  | 'offline.subtitle'
  | 'offline.syncing'
  | 'offline.uploading'
  | 'offline.pending'
  | 'offline.willSync'
  // ── Skip Link ────────────────────────────────────────────────
  | 'skipToContent'
  // ── Dashboard Cards ──────────────────────────────────────────
  | 'dashboard.bodyIntelligence'
  | 'dashboard.dailyActions'
  | 'dashboard.progressMirror'
  | 'dashboard.timeline'
  | 'dashboard.nutrition'
  | 'dashboard.hydration'
  | 'dashboard.steps'
  | 'dashboard.workout'
  | 'dashboard.viewHistory'
  // ── Analytics ───────────────────────────────────────────────
  | 'analytics.title'
  | 'analytics.weight.trend'
  | 'analytics.calories.trend'
  | 'analytics.workouts.trend'
  | 'analytics.noData'
  // ── Onboarding ──────────────────────────────────────────────
  | 'onboarding.welcome'
  | 'onboarding.goal.title'
  | 'onboarding.units.title'
  | 'onboarding.complete'
  | 'onboarding.appTitle'
  | 'onboarding.purposeLine'
  | 'onboarding.privacyLine'
  | 'onboarding.getStarted'
  | 'onboarding.aboutYou.heading'
  | 'onboarding.aboutYou.subheading'
  | 'onboarding.aboutYou.displayName'
  | 'onboarding.aboutYou.displayNamePlaceholder'
  | 'onboarding.aboutYou.optional'
  | 'onboarding.aboutYou.birthYear'
  | 'onboarding.aboutYou.sexAtBirth'
  | 'onboarding.aboutYou.height'
  | 'onboarding.aboutYou.heightPlaceholder'
  | 'onboarding.aboutYou.heightHelper'
  | 'onboarding.aboutYou.continue'
  | 'onboarding.aboutYou.skip'
  | 'onboarding.validation.invalidBirthYear'
  | 'onboarding.validation.tooYoung'
  | 'onboarding.validation.heightTooShort'
  | 'onboarding.validation.heightTooTall'
  | 'onboarding.validation.weightTooLow'
  | 'onboarding.validation.weightTooHigh'
  | 'onboarding.goal.heading'
  | 'onboarding.goal.subheading'
  | 'onboarding.goal.fatLoss'
  | 'onboarding.goal.fatLossDesc'
  | 'onboarding.goal.recomposition'
  | 'onboarding.goal.recompositionDesc'
  | 'onboarding.goal.muscleGain'
  | 'onboarding.goal.muscleGainDesc'
  | 'onboarding.goal.performance'
  | 'onboarding.goal.performanceDesc'
  | 'onboarding.goal.maintenance'
  | 'onboarding.goal.maintenanceDesc'
  | 'onboarding.goal.targetChange'
  | 'onboarding.goal.approach'
  | 'onboarding.goal.setGoal'
  | 'onboarding.goal.skip'
  | 'onboarding.baseline.heading'
  | 'onboarding.baseline.subheading'
  | 'onboarding.baseline.logWeight'
  | 'onboarding.baseline.kg'
  | 'onboarding.baseline.weightHelper'
  | 'onboarding.baseline.logged'
  | 'onboarding.baseline.progressPhoto'
  | 'onboarding.baseline.upload'
  | 'onboarding.baseline.uploadAriaLabel'
  | 'onboarding.baseline.photoHelper'
  | 'onboarding.baseline.uploaded'
  | 'onboarding.baseline.weightRationale'
  | 'onboarding.baseline.weightRecorded'
  | 'onboarding.baseline.addReminder'
  | 'onboarding.baseline.continue'
  | 'onboarding.baseline.skip'
  | 'onboarding.food.heading'
  | 'onboarding.food.subheading'
  | 'onboarding.food.favoriteCuisines'
  | 'onboarding.food.dietaryPreferences'
  | 'onboarding.food.allergies'
  | 'onboarding.food.commonStaples'
  | 'onboarding.food.addLocalLater'
  | 'onboarding.food.addLocalDesc'
  | 'onboarding.food.continue'
  | 'onboarding.food.skip'
  | 'onboarding.cuisine.mediterranean'
  | 'onboarding.cuisine.asian'
  | 'onboarding.cuisine.american'
  | 'onboarding.cuisine.mexican'
  | 'onboarding.cuisine.indian'
  | 'onboarding.cuisine.middleEastern'
  | 'onboarding.diet.vegetarian'
  | 'onboarding.diet.vegan'
  | 'onboarding.diet.keto'
  | 'onboarding.diet.lowCarb'
  | 'onboarding.diet.highProtein'
  | 'onboarding.diet.paleo'
  | 'onboarding.allergy.gluten'
  | 'onboarding.allergy.dairy'
  | 'onboarding.allergy.nuts'
  | 'onboarding.allergy.soy'
  | 'onboarding.allergy.eggs'
  | 'onboarding.allergy.shellfish'
  | 'onboarding.staple.rice'
  | 'onboarding.staple.pasta'
  | 'onboarding.staple.bread'
  | 'onboarding.staple.oats'
  | 'onboarding.staple.potatoes'
  | 'onboarding.staple.chicken'
  | 'onboarding.finalTouches.heading'
  | 'onboarding.finalTouches.subheading'
  | 'onboarding.finalTouches.mealCamera'
  | 'onboarding.finalTouches.mealCameraDesc'
  | 'onboarding.finalTouches.wearable'
  | 'onboarding.finalTouches.wearableDesc'
  | 'onboarding.finalTouches.photoReminders'
  | 'onboarding.finalTouches.photoRemindersDesc'
  | 'onboarding.finalTouches.coachingTone'
  | 'onboarding.finalTouches.preview'
  | 'onboarding.finalTouches.toneChangeNote'
  | 'onboarding.finalTouches.finish'
  | 'onboarding.tone.strict'
  | 'onboarding.tone.strictDesc'
  | 'onboarding.tone.strictPreview'
  | 'onboarding.tone.analytical'
  | 'onboarding.tone.analyticalDesc'
  | 'onboarding.tone.analyticalPreview'
  | 'onboarding.tone.supportive'
  | 'onboarding.tone.supportiveDesc'
  | 'onboarding.tone.supportivePreview'
  | 'onboarding.tone.minimal'
  | 'onboarding.tone.minimalDesc'
  | 'onboarding.tone.minimalPreview'
  | 'onboarding.privacy.title'
  | 'onboarding.privacy.description'
  | 'onboarding.privacy.generatedImages'
  | 'onboarding.privacy.labelGenerated'
  | 'onboarding.privacy.changeLater'
  | 'onboarding.privacy.agree'
  | 'onboarding.privacy.notNow'
  | 'onboarding.allSet.heading'
  | 'onboarding.allSet.subheading'
  | 'onboarding.allSet.uploadPhoto'
  | 'onboarding.allSet.logMeal'
  | 'onboarding.allSet.skip'
  | 'onboarding.allSet.skipNav'
  // ── Home Page Insights ──────────────────────────────────────
  | 'home.insight.peakState'
  | 'home.insight.solidProgress'
  | 'home.insight.startSmall'
  | 'home.insight.ready'
  | 'home.insight.streak'
  | 'home.insight.incredibleStreak'
  | 'home.defaultGoalWarning'
  | 'home.trendingLeaner'
  | 'home.buildingStrength'
  | 'home.stableProgress'
  | 'home.comingSoon'
  | 'home.customTarget'
  | 'home.autoTarget'
  | 'home.startLogging'
  | 'home.excellentMomentum'
  | 'home.steadyProgress'
  | 'home.smallWins'
  | 'home.noWorkoutToday'
  | 'home.workoutCalories'
  | 'home.goalDefault'
  | 'home.goalUserDefined'
  | 'home.refreshError'
  | 'home.refreshErrorConnection'
  | 'home.refreshErrorPartial'
  | 'home.refreshErrorUnexpected'
  | 'home.over'
  | 'home.low'
  | 'home.kcalOverGoal'
  | 'home.kcalRemaining'
  | 'home.dailyGoal'
  | 'home.protein'
  | 'home.carbs'
  | 'home.fat'
  | 'home.todaysFuel'
  // ── Experiment Reminder Card ────────────────────────────
  | 'home.experiment.activeLabel'
  | 'home.experiment.dayOf'
  | 'home.experiment.daysLeft'
  | 'home.experiment.progress'
  | 'home.experiment.complete'
  | 'home.experiment.viewDetails'
  | 'home.experiment.category.nutrition'
  | 'home.experiment.category.training'
  | 'home.experiment.category.habit'
  | 'home.experiment.justStarted'
  | 'home.experiment.almostDone'
  // ── Home Page Cards (previously hardcoded) ──────────────
  | 'home.score.excellent'
  | 'home.score.good'
  | 'home.score.gettingStarted'
  | 'home.score.noData'
  | 'home.score.dayStreak'
  | 'home.popup.whatRingMeans'
  | 'home.popup.ringFillsDescription'
  | 'home.popup.tapOutsideToClose'
  | 'home.info.whatIsBodyIntelligence'
  | 'home.info.holisticDescription'
  | 'home.info.scoreFactors'
  | 'home.info.nutritionCalorieProtein'
  | 'home.info.hydrationWaterIntake'
  | 'home.info.activityWorkoutCalories'
  | 'home.info.streakConsecutiveDays'
  | 'home.info.weightsAdaptGoal'
  | 'home.hydration.tooMuch'
  | 'home.hydration.drinkMore'
  | 'home.hydration.glasses'
  | 'home.insight.aiInsight'
  | 'home.insight.confidenceHigh'
  | 'home.insight.confidenceMed'
  | 'home.insight.confidenceLow'
  | 'home.insight.aiModel'
  | 'home.insight.ruleBased'
  | 'home.insight.recorded'
  | 'home.insight.dataSourcesUsed'
  | 'home.insight.howDerivedAi'
  | 'home.insight.howDerivedRule'
  | 'home.insight.detailedInsights'
  | 'home.provenance.hydration'
  | 'home.provenance.workoutCalBurned'
  | 'home.provenance.proteinAvg'
  | 'home.provenance.goalLabel'
  | 'home.progressMirror.title'
  | 'home.progressMirror.evolution'
  | 'home.progressMirror.evolving'
  | 'home.soon'
  | 'home.tapToLogMeals'
  // ── Workouts Page ──────────────────────────────────────
  | 'workouts.readyToTrack'
  | 'workouts.autoPauseGps'
  | 'workouts.bleHeartRate'
  | 'workouts.connected'
  | 'workouts.optional'
  | 'workouts.photoAttach'
  | 'workouts.duringWorkout'
  | 'workouts.routeFollowing'
  | 'workouts.liveMap'
  | 'workouts.offlineReady'
  | 'workouts.cachedMaps'
  | 'workouts.controlsLocked'
  | 'workouts.tapToLock'
  | 'workouts.connecting'
  | 'workouts.tapToPair'
  | 'workouts.run'
  | 'workouts.ride'
  | 'workouts.walk'
  | 'workouts.hike'
  | 'workouts.swim'
  | 'workouts.other'
  // ── Analytics/Intelligence Page ────────────────────────────────
  | 'analytics.loading'
  | 'analytics.welcome'
  | 'analytics.startTracking'
  | 'analytics.weight'
  | 'analytics.bodyFat'
  | 'analytics.leanMass'
  | 'analytics.calories'
  | 'analytics.training'
  | 'analytics.recovery'
  | 'analytics.metric'
  | 'analytics.trackBodyWeight'
  | 'analytics.fatPercentage'
  | 'analytics.muscleMass'
  | 'analytics.dailyIntake'
  | 'analytics.workoutActivity'
  | 'analytics.calorieBalance'
  | 'analytics.logMoreData'
  | 'analytics.weightStable'
  | 'analytics.weightUp'
  | 'analytics.weightDown'
  | 'analytics.bodyFatDown'
  | 'analytics.bodyFatUp'
  | 'analytics.bodyFatStable'
  | 'analytics.buildingMuscle'
  | 'analytics.muscleDeclining'
  | 'analytics.muscleMaintained'
  | 'analytics.calorieIntake'
  | 'analytics.trainingActivity'
  | 'analytics.recoveryStatus'
  | 'analytics.performanceIntelligence'
  | 'analytics.dataPointDetails'
  | 'analytics.sleep'
  | 'analytics.water'
  | 'analytics.tapChartBreakdown'
  | 'analytics.close'
  | 'analytics.trendLine'
  | 'analytics.trendLineDesc'
  | 'analytics.on'
  | 'analytics.off'
  | 'analytics.cachedData'
  | 'analytics.viewingCachedData'
  | 'analytics.trend.increasing'
  | 'analytics.trend.growing'
  | 'analytics.trend.rising'
  | 'analytics.trend.decreasing'
  | 'analytics.trend.declining'
  | 'analytics.trend.dropping'
  | 'analytics.trend.stableLabel'
  | 'analytics.aiInsight'
  | 'analytics.restRecovery'
  | 'analytics.selectToAnalyze'
  | 'analytics.loadingData'
  | 'analytics.noDataYet'
  | 'analytics.addMeasurements'
  | 'analytics.range'
  | 'analytics.insight.weightUp'
  | 'analytics.insight.weightDown'
  | 'analytics.insight.weightStable'
  | 'analytics.insight.bodyFatDown'
  | 'analytics.insight.bodyFatUp'
  | 'analytics.insight.bodyFatStable'
  | 'analytics.insight.leanMassUp'
  | 'analytics.insight.leanMassDown'
  | 'analytics.insight.leanMassStable'
  | 'analytics.insight.caloriesAvg'
  | 'analytics.insight.trainingCount'
  | 'analytics.insight.trainingNone'
  | 'analytics.insight.recovery'
  | 'analytics.insight.default'
  | 'analytics.explanation.weight'
  | 'analytics.explanation.bodyFat'
  | 'analytics.explanation.leanMass'
  | 'analytics.explanation.calories'
  | 'analytics.explanation.training'
  | 'analytics.explanation.recovery'
  | 'analytics.explanation.default'
  | 'analytics.bodyComposition'
  | 'analytics.weightProgress'
  | 'analytics.noBodyData'
  | 'analytics.logWeightToTrack'
  | 'analytics.currentKg'
  | 'analytics.trend'
  | 'analytics.losing'
  | 'analytics.gaining'
  | 'analytics.progress'
  | 'analytics.lostWeight'
  | 'analytics.gainedWeight'
  | 'analytics.weightStableMsg'
  | 'analytics.nutritionAnalysis'
  | 'analytics.yourEatingHabits'
  | 'analytics.noNutritionData'
  | 'analytics.logMealsProgress'
  | 'analytics.dailyAverage'
  | 'analytics.caloriesUnit'
  | 'analytics.proteinIntake'
  | 'analytics.proteinIntakeTip'
  | 'analytics.carbTiming'
  | 'analytics.carbTimingTip'
  | 'analytics.fatQuality'
  | 'analytics.fatQualityTip'
  | 'analytics.metabolicStability'
  | 'analytics.avgKcalPerDay'
  | 'analytics.calorieBalanceTip'
  | 'analytics.dailyAverageSummary'
  | 'analytics.trainingOverview'
  | 'analytics.yourWorkouts'
  | 'analytics.noWorkoutsLogged'
  | 'analytics.startTrackingWorkouts'
  | 'analytics.totalLabel'
  | 'analytics.workoutsMinutesAvg'
  | 'analytics.trainingVolume'
  | 'analytics.units'
  | 'analytics.totalWorkload'
  | 'analytics.recoveryScore'
  | 'analytics.howWellRecover'
  | 'analytics.overtrainingRadar'
  | 'analytics.balanced'
  | 'analytics.radarVolume'
  | 'analytics.radarRecovery'
  | 'analytics.radarSleep'
  | 'analytics.radarCalories'
  | 'analytics.radarStress'
  // ── Profile Page ───────────────────────────────────────────────
  | 'profile.editProfile'
  | 'profile.moreOptions'
  | 'profile.settings'
  | 'profile.signOut'
  | 'profile.resetEverything'
  | 'profile.deleteAccount'
  | 'profile.uploadAvatar'
  | 'profile.changeAvatar'
  | 'profile.yourName'
  | 'profile.currentWeight'
  | 'profile.targetWeight'
  | 'profile.gender'
  | 'profile.dailyCalorieTarget'
  | 'profile.autoCalculation'
  | 'profile.excellent'
  | 'profile.goodProgress'
  | 'profile.keepTracking'
  | 'profile.consistency'
  | 'profile.progressPhotos'
  | 'profile.addPhoto'
  | 'profile.bodyComposition'
  | 'profile.streak'
  | 'profile.days'
  | 'profile.level'
  | 'profile.buildingHabits'
  | 'profile.xpProgress'
  | 'profile.myAccount'
  | 'profile.improving'
  | 'profile.stable'
  | 'profile.declining'
  | 'profile.weightTrendingDown'
  | 'profile.weightTrendingUp'
  | 'profile.keepLogging'
  | 'profile.trainingStats'
  | 'profile.workouts'
  | 'profile.daysTracked'
  | 'profile.consistencyScore'
  | 'profile.consistencyExcellent'
  | 'profile.consistencyGood'
  | 'profile.consistencyBuilding'
  | 'profile.consistencyStart'
  | 'profile.identitySnapshot'
  | 'profile.export'
  | 'profile.totalXP'
  | 'profile.nutritionScore'
  | 'profile.photos'
  | 'profile.meals'
  | 'profile.excellentTracking'
  | 'profile.goodProgressHabit'
  | 'profile.buildingHabitsDaily'
  | 'profile.startTracking'
  | 'profile.resetSuccess'
  | 'profile.resetSuccessDesc'
  | 'profile.resetFailed'
  | 'profile.resetFailedRetry'
  | 'profile.deleteAccountSuccess'
  | 'profile.deleteAccountSuccessDesc'
  | 'profile.deleteAccountFailed'
  | 'profile.deleteAccountFailedRetry'
  | 'profile.journeyToday'
  | 'profile.resetApp'
  | 'profile.resetAppDesc'
  | 'profile.resetting'
  | 'profile.deleteItem.profile'
  | 'profile.deleteItem.meals'
  | 'profile.deleteItem.workouts'
  | 'profile.deleteItem.photos'
  | 'profile.deleteItem.goals'
  | 'profile.deleteCannotUndo'
  | 'profile.deleteNeedNewAccount'
  | 'profile.bodyFatEstimatedAt'
  | 'profile.excellentConsistency'
  | 'profile.steadyProgressEvolution'
  | 'profile.keepLoggingEvolution'
  | 'profile.stayConsistentTracking'
  | 'profile.aiEvolutionSummary'
  | 'profile.milestones'
  | 'profile.achieved'
  | 'profile.loadingMilestones'
  | 'profile.goalArchitecture'
  | 'profile.primaryGoalLabel'
  | 'profile.custom'
  | 'profile.auto'
  | 'profile.proteinTarget'
  | 'profile.workoutDaysPerWeek'
  | 'profile.aiBodyComposition'
  | 'profile.setup'
  | 'profile.uploadToEnableAnalysis'
  | 'profile.uploadForEstimates'
  | 'profile.update'
  | 'profile.photoPoweredEstimation'
  | 'profile.bodyFat'
  | 'profile.estimatedRange'
  | 'profile.muscleTone'
  | 'profile.aiEstimationFromPhotos'
  | 'profile.transformationArchive'
  | 'profile.upload'
  | 'profile.loadingPhotos'
  | 'profile.uploadForAnalysis'
  | 'profile.uploadFirstPhoto'
  | 'profile.viewAll'
  | 'profile.category.nutrition'
  | 'profile.category.training'
  | 'profile.category.habit'
  | 'profile.microExperiments'
  | 'profile.activeLabel'
  | 'profile.experimentsReady'
  | 'profile.aiPoweredExperiments'
  | 'profile.generating'
  | 'profile.generate'
  | 'profile.activeExperiment'
  | 'profile.left'
  | 'profile.timeProgress'
  | 'profile.dailyActions'
  | 'profile.completing'
  | 'profile.markAsCompleted'
  | 'profile.done'
  | 'profile.whatYouWillDo'
  | 'profile.starting'
  | 'profile.completed'
  | 'profile.oneAtATime'
  | 'profile.startExperiment'
  | 'profile.loadingExperiments'
  | 'profile.noExperiments'
  | 'profile.tapGenerateAbove'
  | 'profile.tapForDetailsOneActive'
  | 'profile.dayExperiment'
  | 'profile.expectedOutcome'
  | 'profile.whyItWorks'
  | 'profile.tipsForSuccess'
  | 'profile.startThisExperiment'
  | 'profile.completeCurrentFirst'
  | 'profile.progressPhoto'
  | 'profile.photoStoredSecurely'
  | 'profile.date'
  | 'profile.bodyWeight'
  | 'profile.bmi.severelyUnderweight'
  | 'profile.bmi.underweight'
  | 'profile.bmi.normalWeight'
  | 'profile.bmi.overweight'
  | 'profile.bmi.obese1'
  | 'profile.bmi.obese2'
  | 'profile.bmi.obese3'
  | 'profile.range'
  | 'profile.muscleMass'
  | 'profile.estimatedLeanMass'
  | 'profile.leanMassDescription'
  | 'profile.detectedChanges'
  | 'profile.notes'
  | 'profile.visionLanguageModel'
  | 'profile.bodyCompositionFromPhoto'
  | 'profile.aiEstimatesDisclaimer'
  | 'profile.highlightedPhoto'
  | 'profile.deletePhoto'
  | 'profile.deleteThisPhoto'
  | 'profile.deletePhotoDesc'
  | 'profile.deleting'
  | 'profile.deletePermanently'
  | 'profile.allPhotos'
  | 'profile.tapToViewDetails'
  | 'profile.selectImageFile'
  | 'profile.imageLessThan2MB'
  | 'profile.avatarUpdated'
  | 'profile.avatarUploadFailed'
  | 'profile.currentWeightRequiredToast'
  | 'profile.currentWeightRequiredDesc'
  | 'profile.goalWeightMismatch'
  | 'profile.adjustGoalOrWeight'
  | 'profile.validation.targetWeightRange'
  | 'profile.validation.fatLossTargetAbove'
  | 'profile.validation.muscleGainTargetBelow'
  | 'profile.validation.maintenanceClose'
  | 'profile.validation.recompositionClose'
  | 'profile.tapToChangePhoto'
  | 'profile.displayName'
  | 'profile.emailLabel'
  | 'profile.emailCannotBeChanged'
  | 'profile.currentWeightLabel'
  | 'profile.weightPlaceholder'
  | 'profile.currentWeightRequired'
  | 'profile.heightCm'
  | 'profile.heightPlaceholder'
  | 'profile.selectPlaceholder'
  | 'profile.male'
  | 'profile.female'
  | 'profile.birthDate'
  | 'profile.biologicalSex'
  | 'profile.activity.sedentaryDesc'
  | 'profile.activity.lightDesc'
  | 'profile.activity.moderateDesc'
  | 'profile.activity.activeDesc'
  | 'profile.activity.veryActiveDesc'
  | 'profile.targetWeightKg'
  | 'profile.dailyCalories'
  | 'profile.autoCalc'
  | 'profile.leaveEmptyAutoCalc'
  | 'profile.aiCalcDescription'
  | 'profile.customMacroTargets'
  | 'profile.overrideMacros'
  | 'profile.macroAutoCalcDescription'
  | 'profile.proteinG'
  | 'profile.proteinTip.fatLoss'
  | 'profile.proteinTip.muscleGain'
  | 'profile.autoCalcProteinExample'
  | 'profile.gPerDay'
  | 'profile.carbsG'
  | 'profile.autoCalcCarbsExample'
  | 'profile.fatG'
  | 'profile.autoCalcFatExample'
  | 'profile.estimatedMacroSplit'
  | 'profile.saveChanges'
  | 'profile.photoDeleted'
  | 'profile.couldNotDeletePhoto'
  | 'profile.sessionExpired'
  | 'profile.noDeletePermission'
  | 'profile.tooManyRequests'
  | 'profile.serverError'
  | 'profile.networkError'
  | 'profile.checkConnection'
  | 'profile.deleteFailed'
  | 'profile.experimentsGenerated'
  | 'profile.basedOnGoalsHabits'
  | 'profile.noNewExperiments'
  | 'profile.tryCompleteFirst'
  | 'profile.failedGenerateExperiments'
  | 'profile.failedCompleteExperiment'
  | 'profile.experimentCompleted'
  | 'profile.generatingNewExperiments'
  | 'profile.completedOnTime'
  | 'profile.completedEarly'
  | 'profile.failedCompleteExperimentRetry'
  | 'profile.activeExperimentExists'
  | 'profile.experimentAlreadyInProgress'
  | 'profile.failedStartExperiment'
  | 'profile.experimentStarted'
  | 'profile.experimentStartedDesc'
  | 'profile.failedStartExperimentRetry'
  | 'profile.goalUpdated'
  | 'profile.goalUpdatedDesc'
  | 'profile.failedUpdateGoal'
  | 'profile.failedUpdateGoalRetry'
  | 'profile.profileUpdated'
  | 'profile.profileUpdatedDesc'
  | 'profile.profileUpdateFailed'
  | 'profile.pleaseTryAgain'
  | 'profile.profileUpdateFailedRetry'
  | 'profile.failedToLoadProfile'
  | 'profile.defaultName'
  | 'profile.xp'
  | 'profile.ai'
  | 'profile.bf'
  | 'profile.kg'
  | 'profile.bmi'
  | 'profile.target'
  | 'profile.notAvailable'
  | 'profile.deleteAccount.warning'
  | 'profile.deleteAccount.permanentlyDelete'
  | 'profile.deleteAccount.allDataIncluding'
  | 'profile.macroOverrideDesc'
  | 'profile.macroInfoBanner'
  | 'profile.proteinLabel'
  | 'profile.carbsLabel'
  | 'profile.fatLabel'
  | 'profile.proteinTip.recomposition'
  | 'profile.proteinTip.maintenance'
  | 'profile.carbsTip.fatLoss'
  | 'profile.carbsTip.muscleGain'
  | 'profile.carbsTip.default'
  | 'profile.fatTip.fatLoss'
  | 'profile.fatTip.muscleGain'
  | 'profile.fatTip.default'
  | 'profile.adjustGoal'
  | 'profile.adjustGoalDesc'
  | 'profile.current'
  | 'profile.editProfileDesc'
  | 'profile.errors.fetchFailed'
  | 'profile.errors.nonJsonResponse'
  | 'profile.at'
  | 'common.unknownError'
  | 'notifications.errors.fetchFailed'
  | 'notifications.errors.loadFailed'
  | 'notifications.errors.markReadFailed'
  // ── Notifications ─────────────────────────────────────────
  | 'notifications.title'
  | 'notifications.unread'
  | 'notifications.allCaughtUp'
  | 'notifications.markAllRead'
  | 'notifications.noNotifications'
  | 'notifications.willNotifyDesc'
  // ── Iron Coach Tabs ──────────────────────────────────────────
  | 'coach.tabs.progress'
  | 'coach.tabs.planner'
  | 'coach.tabs.chat'
  | 'coach.progress.subtitle'
  | 'coach.planner.subtitle'
  // ── Progress Tracker (Weight) ──────────────────────────────────
  | 'progress.muscle.chest'
  | 'progress.muscle.back'
  | 'progress.muscle.shoulders'
  | 'progress.muscle.biceps'
  | 'progress.muscle.triceps'
  | 'progress.muscle.legs'
  | 'progress.muscle.glutes'
  | 'progress.muscle.core'
  | 'progress.muscle.calves'
  | 'progress.muscle.forearms'
  | 'progress.muscle.fullBody'
  | 'progress.muscle.other'
  | 'progress.effort.easy'
  | 'progress.effort.moderate'
  | 'progress.effort.hard'
  | 'progress.effort.max'
  | 'progress.effort.failure'
  | 'progress.stats.volume'
  | 'progress.stats.sets'
  | 'progress.stats.reps'
  | 'progress.stats.prs'
  | 'progress.stats.volumeDesc'
  | 'progress.week'
  | 'progress.noLogs'
  | 'progress.tapToLog'
  | 'progress.maxWeight'
  | 'progress.est1rm'
  | 'progress.totalSets'
  | 'progress.entry'
  | 'progress.entries'
  | 'progress.recentPRs'
  | 'progress.pr.weight'
  | 'progress.pr.volume'
  | 'progress.pr.reps'
  | 'progress.pr.est1rm'
  | 'progress.pr.sets'
  | 'progress.logExercise'
  | 'progress.editEntry'
  | 'progress.form.exercise'
  | 'progress.form.muscleGroup'
  | 'progress.form.weightKg'
  | 'progress.form.maxWeightKg'
  | 'progress.form.minWeightKg'
  | 'progress.form.reps'
  | 'progress.form.sets'
  | 'progress.form.rpe'
  | 'progress.form.effort'
  | 'progress.form.restSec'
  | 'progress.form.notes'
  | 'progress.placeholder.exercise'
  | 'progress.delete.title'
  | 'progress.delete.desc'
  | 'progress.toast.nameRequired'
  | 'progress.toast.nameTooLong'
  | 'progress.toast.weightPositive'
  | 'progress.toast.weightTooHigh'
  | 'progress.toast.repsMin'
  | 'progress.toast.repsTooHigh'
  | 'progress.toast.setsMin'
  | 'progress.toast.setsTooHigh'
  | 'progress.toast.maxWeightConflict'
  | 'progress.toast.maxWeightConflictDesc'
  | 'progress.toast.minWeightConflict'
  | 'progress.toast.minWeightConflictDesc'
  | 'progress.toast.minMaxConflict'
  | 'progress.toast.rpeEffortConflict'
  | 'progress.toast.rpeEffortConflictDesc'
  | 'progress.toast.failedSave'
  | 'progress.toast.failedDelete'
  | 'progress.toast.newPR'
  | 'progress.toast.prOnExercise'
  | 'progress.toast.progressLogged'
  | 'progress.toast.deleted'
  | 'progress.toast.failedToSave'
  | 'progress.toast.failedToDelete'
  // ── Scanner / Scan Food ──────────────────────────────────────
  | 'scanner.scanFood'
  | 'scanner.takePhotoAnalysis'
  | 'scanner.photoFood'
  | 'scanner.openCamera'
  | 'scanner.positionFoodFrame'
  | 'scanner.tapToCapture'
  | 'scanner.analyzing'
  | 'scanner.detectingFood'
  | 'scanner.fewSeconds'
  | 'scanner.foodDetected'
  | 'scanner.confidence'
  | 'scanner.servingSize'
  | 'scanner.macrosAdjusted'
  | 'scanner.detectedItems'
  | 'scanner.adjustItems'
  | 'scanner.amount'
  | 'scanner.itemMacrosRecalc'
  | 'scanner.resetItems'
  | 'scanner.lowConfidence'
  | 'scanner.lowConfidenceDesc'
  | 'scanner.addToWhichMeal'
  | 'scanner.takeAnotherPhoto'
  | 'scanner.somethingWrong'
  | 'scanner.scanWithCamera'
  | 'scanner.foodScanner'
  | 'scanner.scanYourFood'
  | 'scanner.autoDetectInfo'
  | 'scanner.cameraDenied'
  | 'scanner.cameraNotReady'
  | 'scanner.imageProcessError'
  | 'scanner.addFoodFailed'
  | 'scanner.scanBarcode'
  | 'scanner.openingCamera'
  | 'scanner.cameraUnavailable'
  | 'scanner.noCameraDetected'
  | 'scanner.alignBarcode'
  | 'scanner.cameraBlocked'
  | 'scanner.cannotOpenCamera'
  | 'scanner.lookingUpProduct'
  | 'scanner.barcodeNotFound'
  | 'scanner.lookupFailed'
  | 'scanner.enterBarcodeManually'
  | 'scanner.lookingUpDots'
  | 'scanner.lookupBarcode'
  | 'scanner.tryTypingManually'
  | 'scanner.enterManually'
  | 'scanner.positionBarcode'
  | 'scanner.manual'
  | 'scanner.supportedFormats'
  | 'scanner.cameraRequired'
  | 'scanner.cameraRequiredDesc'
  | 'scanner.enterBarcodeManual'
  | 'scanner.productNotFound'
  | 'scanner.barcodeNotInDb'
  | 'scanner.scanAgain'
  | 'scanner.scannerError'
  | 'scanner.youreOffline'
  | 'scanner.barcodeSavedLater'
  | 'scanner.enterBarcode'
  | 'scanner.typeBarcodeFromPackage'
  | 'scanner.searchProduct'
  | 'scanner.barcodeDigitsInfo'
  | 'scanner.verified'
  | 'scanner.servingSizeGrams'
  | 'scanner.addToMeal'
  | 'scanner.dataFromOpenFoodFacts'
  | 'scanner.addQuantityToMeal'
  | 'scanner.addToMealLabel'
  | 'scanner.alignBarcodeFrame'
  | 'scanner.enterNumberManual'
  | 'scanner.supps'
  | 'scanner.addingToMeal'
  | 'scanner.timedOut'
  | 'scanner.serverError'
  | 'scanner.unexpectedResponse'
  | 'scanner.noFoodDetected'
  | 'scanner.noFoodDetectedDesc'
  // ── Weekly Planner ──────────────────────────────────────────
  | 'planner.macro.protein'
  | 'planner.macro.carbs'
  | 'planner.macro.fat'
  | 'planner.macro.cal'
  | 'planner.whyThisPlan'
  | 'planner.why.training'
  | 'planner.why.daysPerWeek'
  | 'planner.why.balancedSplit'
  | 'planner.why.nutrition'
  | 'planner.why.calPerDay'
  | 'planner.why.protein'
  | 'planner.why.intensity'
  | 'planner.why.moderate'
  | 'planner.why.steadyProgress'
  | 'planner.why.recovery'
  | 'planner.why.restDays'
  | 'planner.why.essentialForGrowth'
  | 'planner.why.keyFocusAreas'
  | 'planner.week'
  | 'planner.buildingPlan'
  | 'planner.tabs.workout'
  | 'planner.tabs.nutrition'
  | 'planner.tabs.recovery'
  | 'planner.error.aiUnavailable'
  | 'planner.error.aiUnavailableDesc'
  | 'planner.error.tryAgain'
  | 'planner.error.somethingWrong'
  | 'planner.error.tryAgainLater'
  | 'planner.error.loadingPlan'
  | 'planner.error.loadingPlanDesc'
  | 'planner.badge.aiGenerated'
  | 'planner.badge.auto'
  | 'planner.badge.cached'
  | 'planner.workout'
  | 'planner.rest'
  | 'planner.generating'
  | 'planner.weeklyLimit'
  | 'planner.newPlan'
  | 'planner.workoutTab.min'
  | 'planner.workoutTab.cal'
  | 'planner.workoutTab.warmUp'
  | 'planner.workoutTab.restDay'
  | 'planner.workoutTab.restDayDesc'
  | 'planner.nutritionTab.your7DayAvg'
  | 'planner.nutritionTab.planTarget'
  | 'planner.nutritionTab.water'
  | 'planner.nutritionTab.more'
  | 'planner.recoveryTab.sleepTarget'
  | 'planner.recoveryTab.supplements'
  | 'planner.recoveryTab.noSupplements'
  | 'planner.recoveryTab.thisWeeksFocus'
  | 'planner.toast.aiBusy'
  | 'planner.toast.aiBusyTemplate'
  | 'planner.toast.somethingWrong'
  | 'planner.error.weeklyLimitReached'
  | 'planner.workoutTab.setsReps'
  | 'planner.workoutTab.atWeight'
  | 'planner.nutritionTab.macroAbbr.protein'
  | 'planner.nutritionTab.macroAbbr.carbs'
  | 'planner.nutritionTab.macroAbbr.fat'
  | 'planner.nutritionTab.macroAbbr.cal'
  | 'planner.dayNames.mon'
  | 'planner.dayNames.tue'
  | 'planner.dayNames.wed'
  | 'planner.dayNames.thu'
  | 'planner.dayNames.fri'
  | 'planner.dayNames.sat'
  | 'planner.dayNames.sun'
  | 'planner.weekRange'
  // ── Splash Screen ──────────────────────────────────────────
  | 'splash.greeting.morning'
  | 'splash.greeting.afternoon'
  | 'splash.greeting.evening'
  | 'splash.greeting.night'
  | 'splash.subtext.morning'
  | 'splash.subtext.afternoon'
  | 'splash.subtext.evening'
  | 'splash.subtext.night'
  | 'splash.preparing'
  | 'splash.fetchingProfile'
  | 'splash.loadingNutrition'
  | 'splash.syncingData'
  | 'splash.allSet'
  | 'splash.ariaLabel'
  // ── Auth ──────────────────────────────────────────────────
  | 'auth.appTitle'
  | 'auth.appSubtitle'
  | 'auth.privacyNote'
  | 'auth.signInEmail'
  | 'auth.createAccount'
  | 'auth.back'
  | 'auth.signIn.heading'
  | 'auth.signIn.subheading'
  | 'auth.signIn.signingIn'
  | 'auth.signIn.button'
  | 'auth.signUp.heading'
  | 'auth.signUp.subheading'
  | 'auth.signUp.creatingAccount'
  | 'auth.signUp.button'
  | 'auth.email'
  | 'auth.emailPlaceholder'
  | 'auth.password'
  | 'auth.passwordPlaceholder'
  | 'auth.fullName'
  | 'auth.fullNamePlaceholder'
  | 'auth.confirmPassword'
  | 'auth.confirmPasswordPlaceholder'
  | 'auth.createPasswordPlaceholder'
  | 'auth.passwordHint'
  | 'auth.passwordsMatch'
  | 'auth.passwordsNoMatch'
  | 'auth.passwordStrength.weak'
  | 'auth.passwordStrength.fair'
  | 'auth.passwordStrength.good'
  | 'auth.passwordStrength.strong'
  | 'auth.checkEmail'
  | 'auth.backToSignIn'
  | 'auth.didNotReceive'
  | 'auth.confirmEmail'
  | 'auth.error.default'
  | 'auth.error.invalidCredentials'
  | 'auth.error.tooManyAttempts'
  | 'auth.error.emailNotConfirmed'
  | 'auth.error.emailExists'
  | 'auth.error.passwordTooShort'
  | 'auth.error.passwordWeak'
  | 'auth.error.invalidEmail'
  | 'auth.error.networkError'
  | 'auth.error.signInFailed'
  | 'auth.error.signUpFailed'
  | 'auth.error.passwordResetFailed'
  | 'auth.error.passwordUpdateFailed'
  | 'auth.error.accountDeleted'
  | 'auth.error.sessionExpired'
  | 'auth.error.tooManyAttemptsIn'
  | 'auth.error.lockoutMessage'
  | 'auth.validation.emailRequired'
  | 'auth.validation.invalidEmail'
  | 'auth.validation.passwordRequired'
  | 'auth.validation.passwordMinLength'
  | 'auth.validation.passwordsNoMatch'
  | 'auth.validation.nameRequired'
  | 'auth.signOut.signingOut'
  | 'auth.signOut.goodbye'
  | 'auth.signOut.seeYouSoon'
  | 'auth.signOut.clearingSession'
  | 'auth.signOut.signedOut'
  | 'auth.signOut.redirecting'
  | 'auth.signOut.failed'
  | 'auth.errorBoundary.title'
  | 'auth.errorBoundary.multipleErrors'
  | 'auth.errorBoundary.unexpectedError'
  | 'auth.errorBoundary.returnToSignIn'
  | 'auth.callback.verifying'
  | 'auth.callback.verified'
  | 'auth.callback.redirecting'
  | 'auth.callback.failed'
  | 'auth.callback.failedDefault'
  | 'auth.callback.backToSignIn'
  | 'auth.callback.loading'
  // ── Community ──────────────────────────────────────────────
  | 'community.title'
  | 'community.create'
  | 'community.join'
  | 'community.joinCode'
  | 'community.joinCodePlaceholder'
  | 'community.joinSuccess'
  | 'community.joinError'
  | 'community.name'
  | 'community.description'
  | 'community.maxMembers'
  | 'community.createSuccess'
  | 'community.chat'
  | 'community.members'
  | 'community.leaderboard'
  | 'community.settings'
  | 'community.sendMessage'
  | 'community.noMessages'
  | 'community.noCommunities'
  | 'community.noCommunitiesDesc'
  | 'community.role.owner'
  | 'community.role.admin'
  | 'community.role.member'
  | 'community.leave'
  | 'community.leaveConfirm'
  | 'community.delete'
  | 'community.deleteConfirm'
  | 'community.inviteCode'
  | 'community.inviteCodeCopied'
  | 'community.createInvite'
  | 'community.revokeInvite'
  | 'community.privacy'
  | 'community.shareCalories'
  | 'community.shareWeight'
  | 'community.sharePRs'
  | 'community.shareWorkouts'
  | 'community.shareStreak'
  | 'community.weekly'
  | 'community.monthly'
  | 'community.rank'
  | 'community.score'
  | 'community.workoutScore'
  | 'community.nutritionScore'
  | 'community.progressScore'
  | 'community.engagementScore'
  | 'community.memberStats'
  | 'community.promoteToAdmin'
  | 'community.demoteToMember'
  | 'community.kickMember'
  | 'community.copyInviteCode'
  | 'community.editMessage'
  | 'community.deleteMessage'
  | 'community.reply'
  | 'community.remark.nutrition'
  | 'community.remark.workout'
  | 'community.remark.encouragement'
  | 'community.remark.general'
  | 'community.addRemark'
  | 'community.communityFull'
  | 'community.title'
  | 'community.join'
  | 'community.create'
  | 'community.empty_title'
  | 'community.empty_desc'
  | 'community.no_messages_title'
  | 'community.no_messages_desc'
  | 'community.message_placeholder'
  | 'community.no_leaderboard_title'
  | 'community.no_leaderboard_desc'
  | 'community.create_title'
  | 'community.create_desc'
  | 'community.join_title'
  | 'community.join_desc'
  // ── Community: extra keys ─────────────────────────────────
  | 'community.private'
  | 'community.open'
  | 'community.board'
  | 'community.createButton'
  | 'community.leaveButton'
  | 'community.deleteButton'
  | 'community.cancel'
  | 'community.you'
  | 'community.pts'
  | 'community.fallbackName'
  | 'community.membersCount'
  | 'community.noMembers'
  | 'community.noMembersDesc'
  | 'community.noGlobalRankings'
  | 'community.globalRankings.title'
  | 'community.globalRankings.myCommunities'
  | 'community.time.justNow'
  | 'community.time.minutesAgo'
  | 'community.time.hoursAgo'
  | 'community.time.daysAgo'
  | 'community.time.todayAt'
  | 'community.time.yesterdayAt'
  | 'community.time.at'
  | 'community.time.todayComma'
  | 'community.time.yesterdayComma'
  | 'community.leaderboard.communityRanks'
  | 'community.leaderboard.ranksDesc'
  | 'community.leaderboard.ranksFooter'
  | 'community.leaderboard.communityScore'
  | 'community.leaderboard.you'
  | 'community.leaderboard.pts'
  | 'community.leaderboard.activitySignals'
  | 'community.rankTier.transcend'
  | 'community.rankTier.legend'
  | 'community.rankTier.master'
  | 'community.rankTier.diamond'
  | 'community.rankTier.platinum'
  | 'community.rankTier.gold'
  | 'community.rankTier.silver'
  | 'community.rankTier.bronze'
  | 'community.rankTier.steel'
  | 'community.rankTier.iron'
  | 'community.rankTier.starter'
  | 'community.settings.communityInfo'
  | 'community.settings.avatar'
  | 'community.settings.uploading'
  | 'community.settings.apply'
  | 'community.settings.change'
  | 'community.settings.avatarFormats'
  | 'community.settings.saving'
  | 'community.settings.saveChanges'
  | 'community.settings.inviteCodes'
  | 'community.settings.newCode'
  | 'community.settings.noInviteCodes'
  | 'community.settings.uses'
  | 'community.settings.expires'
  | 'community.settings.inactive'
  | 'community.settings.memberManagement'
  | 'community.settings.demote'
  | 'community.settings.transfer'
  | 'community.settings.kick'
  | 'community.settings.privacyControls'
  | 'community.settings.privacyDesc'
  | 'community.settings.caloriesMacros'
  | 'community.settings.caloriesMacrosDesc'
  | 'community.settings.workouts'
  | 'community.settings.workoutsDesc'
  | 'community.settings.weight'
  | 'community.settings.weightDesc'
  | 'community.settings.personalRecords'
  | 'community.settings.prsDesc'
  | 'community.settings.streak'
  | 'community.settings.streakDesc'
  | 'community.settings.goals'
  | 'community.settings.goalsDesc'
  | 'community.settings.level'
  | 'community.settings.levelDesc'
  | 'community.settings.bodyMetrics'
  | 'community.settings.bodyMetricsDesc'
  | 'community.settings.myPhotos'
  | 'community.settings.myPhotosDesc'
  | 'community.settings.addPhoto'
  | 'community.settings.dangerZone'
  | 'community.settings.deleteCommunity'
  | 'community.settings.deleteWarning'
  | 'community.settings.exp'
  | 'community.settings.personalRecordsDesc'
  | 'community.create.namePlaceholder'
  | 'community.create.nameTaken'
  | 'community.create.nameAvailable'
  | 'community.create.descriptionPlaceholder'
  | 'community.create.avatarLabel'
  | 'community.create.creating'
  | 'community.join.codeHint'
  | 'community.leaveConfirmDesc'
  | 'community.deleteWarning'
  | 'community.deleteConfirmPrompt'
  | 'community.deleteConfirmPlaceholder'
  | 'community.transferOwnership'
  | 'community.transferDesc'
  | 'community.transferConfirmPrompt'
  | 'community.transferButton'
  | 'community.error.nameMinLength'
  | 'community.error.nameMaxLength'
  | 'community.error.descMaxLength'
  | 'community.error.nameExists'
  | 'community.error.createFailed'
  | 'community.error.inviteCodeLength'
  | 'community.error.joinFailed'
  | 'community.error.invalidCode'
  | 'community.error.codeExpired'
  | 'community.error.communityFull'
  | 'community.error.ownerCannotLeave'
  | 'community.error.promoteFailed'
  | 'community.error.demoteFailed'
  | 'community.error.removeFailed'
  | 'community.error.transferFailed'
  | 'community.error.settingsFailed'
  | 'community.error.avatarUploadFailed'
  | 'community.error.uploadFailed'
  | 'community.error.photoRemoveFailed'
  | 'community.toast.codeCopied'
  | 'community.toast.codeCreated'
  | 'community.toast.codeRevoked'
  | 'community.toast.promoted'
  | 'community.toast.demoted'
  | 'community.toast.memberRemoved'
  | 'community.toast.left'
  | 'community.toast.deleted'
  | 'community.toast.ownershipTransferred'
  | 'community.toast.settingsSaved'
  | 'community.toast.avatarUpdated'
  | 'community.toast.photoUploaded'
  | 'community.toast.uploadFailed'
  | 'community.toast.photoRemoved'
  | 'community.memberStats.joined'
  | 'community.memberStats.noStats'
  | 'community.memberStats.todayNutrition'
  | 'community.memberStats.caloriesConsumed'
  | 'community.memberStats.protein'
  | 'community.memberStats.carbs'
  | 'community.memberStats.fat'
  | 'community.memberStats.todayWorkouts'
  | 'community.memberStats.noWorkoutsToday'
  | 'community.memberStats.workoutsCompleted'
  | 'community.memberStats.bodyWeight'
  | 'community.memberStats.notSet'
  | 'community.memberStats.currentWeight'
  | 'community.memberStats.targetWeight'
  | 'community.memberStats.height'
  | 'community.memberStats.fitnessGoal'
  | 'community.memberStats.activityLevel'
  | 'community.memberStats.fitnessLevel'
  | 'community.memberStats.consistency'
  | 'community.memberStats.weeklyConsistency'
  | 'community.memberStats.days'
  | 'community.memberStats.streak'
  | 'community.memberStats.strengthProgress'
  | 'community.memberStats.rank'
  | 'community.memberStats.volumeKg'
  | 'community.memberStats.sets'
  | 'community.memberStats.exercises'
  | 'community.memberStats.personalRecords'
  | 'community.memberStats.recentExercises'
  | 'community.memberStats.last7Days'
  | 'community.memberStats.photos'
  | 'community.memberStats.noPhotos'
  | 'community.memberStats.noPhotosDesc'
  | 'community.lightbox.close'
  | 'community.lightbox.previous'
  | 'community.lightbox.next'
  | 'community.unknownUser'
  | 'community.alt.newAvatar'
  | 'community.alt.communityPhoto'
  | 'community.alt.avatarPreview'
  | 'community.alt.photo'
  | 'community.aria.rankInfo'
  | 'community.placeholder.inviteCode'
  | 'community.units.days'
  | 'community.units.best'
  | 'community.units.sets'
  | 'community.units.reps';

// ════════════════════════════════════════════════════════════════
// English
// ════════════════════════════════════════════════════════════════
const en: Record<TranslationKey, string> = {
  'nav.home': 'Home',
  'nav.workouts': 'Workouts',
  'nav.foods': 'Foods',
  'nav.profile': 'Profile',
  'nav.settings': 'Settings',
  'nav.coach': 'Iron Coach',
  'nav.intelligence': 'Intelligence',
  'nav.community': 'Community',

  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.loading': 'Loading…',
  'common.error': 'Something went wrong',
  'common.success': 'Success',
  'common.back': 'Back',
  'common.confirm': 'Confirm',
  'common.delete': 'Delete',
  'common.edit': 'Edit',
  'common.add': 'Add',
  'common.done': 'Done',
  'common.search': 'Search',
  'common.filter': 'Filter',
  'common.today': 'Today',
  'common.yesterday': 'Yesterday',
  'common.week': 'This Week',
  'common.month': 'This Month',
  'common.year': 'This Year',
  'common.noData': 'No data yet',
  'common.retry': 'Retry',

  'settings.title': 'Settings',
  'settings.subtitle': 'Manage your preferences and account.',
  'settings.tab.appearance': 'Appearance',
  'settings.tab.account': 'Account',
  'settings.tab.privacy': 'Privacy',
  'settings.tab.notifications': 'Notifications',
  'settings.language.title': 'Language',
  'settings.language.description': 'Choose your preferred language. The interface updates immediately.',
  'settings.language.en': 'English',
  'settings.language.fr': 'Français',
  'settings.language.saved': 'Language updated',
  'settings.units.title': 'Units',
  'settings.units.metric': 'Metric (kg, km)',
  'settings.units.imperial': 'Imperial (lbs, miles)',
  'settings.theme.title': 'Theme',
  'settings.notifications.title': 'Notifications',
  'settings.notifications.push': 'Push Notifications',
  'settings.notifications.email': 'Email Digest',
  'settings.account.title': 'Account',
  'settings.account.signOut': 'Sign Out',
  'settings.account.deleteAccount': 'Delete Account',
  'settings.account.biometric': 'Biometric Authentication',
  'settings.privacy.title': 'Privacy',
  'settings.privacy.ironCoach': 'Iron Coach Data Access',
  'settings.privacy.dataRetention': 'Data Retention',
  'settings.security.title': 'Security',
  'settings.security.description': 'Manage how you sign in and secure your account.',
  'settings.security.biometric': 'Biometric Authentication',
  'settings.security.biometricDesc': 'Use Face ID or Touch ID to unlock.',
  'settings.security.biometricEnabled': 'Biometric authentication enabled',
  'settings.security.biometricDisabled': 'Biometric authentication disabled',
  'settings.security.biometricFailed': 'Failed to enable biometric authentication',
  'settings.security.biometricNotSupported': 'Biometric authentication is not available on this device.',
  'settings.security.twoFactor': 'Two-Factor Authentication',
  'settings.security.twoFactorDesc': 'Add an extra layer of security.',
  'settings.security.twoFactorComingSoon': 'Two-factor authentication coming soon!',
  'settings.security.enable': 'Enable',
  'settings.account.dangerZone': 'Account',
  'settings.account.dangerDesc': 'Sign out or delete your account.',
  'settings.account.deleteDialogTitle': 'Delete Account Permanently?',
  'settings.account.deleteDialogDesc': 'This action cannot be undone. This will permanently delete:',
  'settings.account.deleteItem1': 'All your workout and nutrition data',
  'settings.account.deleteItem2': 'All your progress photos and body metrics',
  'settings.account.deleteItem3': 'Your account and all settings',
  'settings.account.enterPassword': 'Enter your password',
  'settings.account.passwordPlaceholder': 'Your current password',
  'settings.account.typeToConfirm': 'Type to confirm',
  'settings.account.typeExactly': 'Type exactly: DELETE MY ACCOUNT',
  'settings.account.confirmDelete': 'Delete Forever',
  'settings.account.deleteConfirmError': 'Please type "DELETE MY ACCOUNT" exactly to confirm',
  'settings.account.deleteSuccess': 'Account deleted successfully',
  'settings.privacy.ironCoachData': 'Iron Coach Data',
  'settings.privacy.ironCoachDesc': 'Control how your data informs AI insights.',
  'settings.privacy.allowAnalysis': 'Allow Personal Data Analysis',
  'settings.privacy.allowAnalysisDesc': 'Let Iron Coach reference your logs for better advice.',
  'settings.dataManagement.title': 'Data Management',
  'settings.dataManagement.export': 'Export Your Data',
  'settings.dataManagement.exportDesc': 'Download a copy of all your activity.',
  'settings.dataManagement.requestExport': 'Request Export',
  'settings.notifications.masterSwitch': 'Enable Notifications',
  'settings.notifications.masterSwitchDesc': 'Master switch for all notifications.',
  'settings.notifications.sound': 'Sound',
  'settings.notifications.soundDesc': 'Play sound for notifications.',
  'settings.reminders.title': 'Reminders',
  'settings.reminders.description': 'Stay on track with smart reminders.',
  'settings.reminders.workout': 'Workout Reminders',
  'settings.reminders.workoutDesc': 'Get reminded to work out based on your schedule.',
  'settings.reminders.meal': 'Meal Reminders',
  'settings.reminders.mealDesc': 'Reminders to log your meals throughout the day.',
  'settings.reminders.hydration': 'Hydration Reminders',
  'settings.reminders.hydrationDesc': 'Stay hydrated with regular water reminders.',
  'settings.reminders.streakProtection': 'Streak Protection',
  'settings.reminders.streakProtectionDesc': 'Get warned when your streak is at risk.',
  'settings.reminders.experiment': 'Experiment Reminders',
  'settings.reminders.experimentDesc': 'Daily reminders for your active experiments.',
  'settings.insights.title': 'Insights & Achievements',
  'settings.insights.description': 'Celebrate progress and get personalized insights.',
  'settings.insights.dailySummary': 'Daily Summary',
  'settings.insights.dailySummaryDesc': 'Morning briefing of your goals and progress.',
  'settings.insights.premium': 'Premium Insights',
  'settings.insights.premiumDesc': 'Get notified about advanced analytics and tips.',
  'settings.notifications.pushEnabled': 'Push Notifications',
  'settings.notifications.pushEnabledDesc': 'Enable all push notifications',
  'settings.notifications.enabled': 'Notifications enabled',
  'settings.notifications.disabled': 'Notifications disabled',
  'settings.notifications.saved': 'Settings saved',
  'settings.notifications.emailDigest': 'Email Digest',
  'settings.notifications.emailDigestDesc': 'Receive periodic email summaries',
  'settings.notifications.emailNone': 'None',
  'settings.notifications.emailDaily': 'Daily',
  'settings.notifications.emailWeekly': 'Weekly',
  'settings.insights.achievements': 'Achievements',
  'settings.insights.achievementsDesc': 'Celebrate new personal records and milestones.',
  'settings.insights.coachInsights': 'Iron Coach Insights',
  'settings.insights.coachInsightsDesc': 'Personalized tips and motivation from your coach.',
  'settings.insights.motivational': 'Motivational Messages',
  'settings.insights.motivationalDesc': 'Occasional motivational messages to keep you going.',
  'settings.frequency.title': 'Frequency',
  'settings.frequency.description': 'Control how often you receive notifications.',
  'settings.frequency.maxDaily': 'Max Daily Notifications',
  'settings.frequency.maxDailyDesc': 'Maximum notifications per day (3-10).',
  'settings.frequency.quietHours': 'Quiet Hours',
  'settings.frequency.quietHoursDesc': 'No notifications during these hours.',
  'appearance.theme.title': 'Theme',
  'appearance.theme.description': 'Select your preferred visual style.',
  'appearance.theme.keepThis': 'Keep this theme?',
  'appearance.theme.revert': 'Revert',
  'appearance.theme.session': 'Session',
  'appearance.theme.save': 'Save',
  'appearance.theme.theme': 'Theme',
  'appearance.theme.customThemes': 'Custom Themes',
  'appearance.theme.saveTheme': 'Save Theme',

  'theme.light.name': 'Light',
  'theme.light.description': 'Pure clarity. Clean surfaces and calm focus.',
  'theme.dark.name': 'Dark',
  'theme.dark.description': 'Easy on the eyes. Deep, restful tones.',
  'theme.gymbro.name': 'Gymbro',
  'theme.gymbro.description': 'BEAST MODE. Alpha energy. Pure testosterone.',
  'theme.gymgirl.name': 'Gymsis',
  'theme.gymgirl.description': 'Premium elegance. Deep purple and midnight blue.',

  'dialog.deleteAccount.title': 'Delete Account?',
  'dialog.deleteAccount.description': 'This will permanently delete your account and ALL associated data including your profile, meals, workouts, progress photos, and goals. This action cannot be undone.',
  'dialog.deleteAccount.confirm': 'Delete My Account',
  'dialog.deleteAccount.cancel': 'Cancel',
  'dialog.deleteAccount.deleting': 'Deleting...',

  'toast.theme.saved': 'Theme saved',
  'toast.signOut.error': 'Failed to sign out',
  'toast.deleteAccount.success': 'Account deleted successfully',
  'toast.deleteAccount.error': 'Failed to delete account',

  'home.greeting.morning': 'Good morning',
  'home.greeting.afternoon': 'Good afternoon',
  'home.greeting.evening': 'Good evening',
  'home.calories.consumed': 'Consumed',
  'home.calories.remaining': 'Remaining',
  'home.calories.burned': 'Burned',
  'home.macros.protein': 'Protein',
  'home.macros.carbs': 'Carbs',
  'home.macros.fat': 'Fat',
  'home.workouts.thisWeek': 'Workouts this week',
  'home.workouts.noWorkouts': 'No workouts yet',
  'home.streak.label': 'Streak',
  'home.streak.days': 'days',

  'foods.title': 'Foods',
  'foods.search.placeholder': 'Search foods…',
  'foods.add.title': 'Add Food',
  'foods.log.breakfast': 'Breakfast',
  'foods.log.lunch': 'Lunch',
  'foods.log.dinner': 'Dinner',
  'foods.log.snack': 'Snack',
  'foods.barcode.scan': 'Scan Barcode',
  'foods.photo.analyze': 'Analyze Photo',
  'foods.noResults': 'No foods found',
  'foods.calories': 'Calories',
  'foods.protein': 'Protein',
  'foods.carbs': 'Carbs',
  'foods.fat': 'Fat',
  'foods.fiber': 'Fiber',
  'foods.sugar': 'Sugar',
  'foods.sodium': 'Sodium',
  'foods.per100g': 'per 100g',
  'foods.serving': 'Serving',
  'foods.supplements': 'Supplements',
  'foods.hydration': 'Hydration',
  'foods.dailyGoal': 'Daily Goal',
  'foods.weeklyHistory': 'Weekly History',
  'foods.tapForHistory': 'Tap for history',
  'foods.viewingHistory': 'Viewing history - New entries will be logged for this day',
  'foods.noHistory': 'No history data available',
  'foods.now': 'NOW',
  'foods.selected': 'SELECTED',
  'foods.kcal': 'kcal',
  'foods.noLogs': 'no logs',
  'foods.caloriesLeft': 'calories left',
  'foods.overTarget': 'over target',
  'foods.carbohydrates': 'Carbohydrates',
  'foods.addFood': 'Add Food',
  'foods.quickAdd': 'Quick Add',
  'foods.noFoodsLogged': 'No foods logged yet',
  'foods.tapToAdd': 'Tap to add',
  'foods.undoLast': 'Undo Last',
  'foods.clearAll': 'Clear All',
  'foods.glass': 'Glass',
  'foods.bottle': 'Bottle',
  'foods.large': 'Large',
  'foods.goal': 'Goal',
  'foods.insight.overTarget': 'Over target by',
  'foods.insight.proteinOnTrack': 'Protein target on track. Great job!',
  'foods.insight.addProtein': 'Add protein to hit your target.',
  'foods.insight.keepLogging': 'Keep logging to see your progress.',
  'foods.tomorrow': 'Tomorrow',
  'foods.remaining': 'Remaining',
  'foods.viewThisDay': 'View this day',
  'foods.addTo': 'Add to {meal}',
  'foods.searchFoods': 'Search foods...',
  'foods.searchSupplements': 'Search supplements...',
  'foods.scanFood': 'Scan Food with Camera',
  'foods.searching': 'Searching...',
  'foods.loadingMore': 'Loading more...',
  'foods.loadMore': 'Load more',
  'foods.noItemsFound': 'No items found',
  'foods.tryDifferentSearch': 'Try a different search term',
  'foods.generic': 'Generic',
  'foods.addingTo': 'Adding to {meal}',
  'foods.amount': 'Amount',
  'foods.typicalServing': 'Typical serving:',
  'foods.nutritionPreview': 'Nutrition Preview',
  'foods.adding': 'Adding...',
  'foods.addQuantity': 'Add {quantity}{unit}',
  'foods.postWorkoutRecovery': 'Post-workout recovery',
  'foods.supportTraining': 'Support training adaptation',
  'foods.recoveryAdvice': 'Consider adding ~{amount}g of protein within the next 2 hours to optimize recovery.',
  'foods.supplementUpdated': 'Supplement updated',
  'foods.supplementLogged': 'Supplement logged',
  'foods.supplementRemoved': 'Supplement removed',
  'foods.cannotAddUnidentified': 'Cannot add unidentified food',
  'foods.cannotAddUnidentifiedDesc': "The AI couldn't reliably identify this food. Please try scanning again with better lighting.",
  'foods.unknownFood': 'Unknown Food',
  'foods.unknownSupplement': 'Unknown Supplement',
  'foods.perServing': 'per serving',
  'foods.item': 'item',
  'foods.items': 'items',

  'workouts.title': 'Workouts',
  'workouts.add': 'Add Workout',
  'workouts.start': 'Start',
  'workouts.startWorkout': 'Start Workout',
  'workouts.chooseActivity': 'Choose Activity',
  'workouts.greatWorkout': 'Great workout!',
  'workouts.activityCompleted': 'completed',
  'workouts.movingTime': 'Moving time',
  'workouts.elevationGain': 'Elevation gain',
  'workouts.currentPace': 'Current Pace',
  'workouts.lastKm': 'Last km',
  'workouts.avgSpeed': 'Avg speed',
  'workouts.showLess': 'Show less',
  'workouts.moreMetrics': 'More metrics',
  'workouts.resume': 'Resume',
  'workouts.pause': 'Pause',
  'workouts.share': 'Share',
  'workouts.saving': 'Saving...',
  'workouts.importGPX': 'Import GPX Route',
  'workouts.locationDenied': 'Location permission denied. Please enable location access in your browser settings to track workouts.',
  'workouts.gpsError': 'GPS Error',
  'workouts.online': 'Online',
  'workouts.offline': 'Offline',
  'workouts.syncing': 'Syncing',
  'workouts.history': 'History',
  'workouts.noWorkouts': 'No workouts logged',
  'workouts.duration': 'Duration',
  'workouts.distance': 'Distance',
  'workouts.calories': 'Calories',
  'workouts.pace': 'Pace',
  'workouts.heartRate': 'Heart Rate',
  'workouts.type.running': 'Running',
  'workouts.type.cycling': 'Cycling',
  'workouts.type.swimming': 'Swimming',
  'workouts.type.strength': 'Strength',
  'workouts.type.walking': 'Walking',
  'workouts.type.yoga': 'Yoga',
  'workouts.type.other': 'Other',
  'workouts.type.hike': 'Hike',
  'workouts.type.ride': 'Ride',
  'workouts.recent': 'Recent Workouts',
  'workouts.complete': 'Workout Complete!',
  'workouts.paused': 'Paused',
  'workouts.laps': 'Laps',
  'workouts.lap': 'Lap',
  'workouts.save': 'Save Workout',
  'workouts.discard': 'Discard',
  'workouts.exportGPX': 'Export GPX',
  'workouts.notes': 'Notes',
  'workouts.notesPlaceholder': 'How was your workout?',
  'workouts.howDidItFeel': 'How did it feel?',
  'workouts.photos': 'Photos',
  'workouts.addPhoto': 'Add Photo',
  'workouts.noPhotos': 'No photos yet',
  'workouts.hrMonitor': 'Heart Rate Monitor',
  'workouts.hrTapToPair': 'Tap to pair via Bluetooth',
  'workouts.hrConnecting': 'Connecting...',
  'workouts.hrDisconnect': 'Disconnect',
  'workouts.avgPace': 'Avg Pace',
  'workouts.selectActivity': 'Select Activity',
  'workouts.selectActivityFirst': 'Select an activity first',
  'workouts.startFirst': 'Start your first workout!',
  'workouts.min': 'MIN',
  'workouts.max': 'MAX',
  'workouts.avg': 'AVG',
  'workouts.bpm': 'BPM',
  'workouts.km': 'km',
  'workouts.pr': 'PR',
  'workouts.hrZone.recovery': 'Recovery',
  'workouts.hrZone.endurance': 'Endurance',
  'workouts.hrZone.tempo': 'Tempo',
  'workouts.hrZone.threshold': 'Threshold',
  'workouts.hrZone.vo2max': 'VO2 Max',
  'workouts.activity.run': 'Run',
  'workouts.activity.cycle': 'Cycle',
  'workouts.activity.walk': 'Walk',
  'workouts.activity.hike': 'Hike',
  'workouts.activity.swim': 'Swim',
  'workouts.activity.other': 'Other',

  'profile.title': 'Profile',
  'profile.edit': 'Edit Profile',
  'profile.goal': 'Goal',
  'profile.weight': 'Weight',
  'profile.height': 'Height',
  'profile.age': 'Age',
  'profile.sex': 'Sex',
  'profile.activityLevel': 'Activity Level',
  'profile.goal.fat_loss': 'Fat Loss',
  'profile.goal.muscle_gain': 'Muscle Gain',
  'profile.goal.recomposition': 'Recomposition',
  'profile.goal.maintenance': 'Maintenance',
  'profile.goal.performance': 'Performance',
  'profile.activity.sedentary': 'Sedentary',
  'profile.activity.light': 'Light Activity',
  'profile.activity.moderate': 'Moderate',
  'profile.activity.active': 'Active',
  'profile.activity.very_active': 'Very Active',

  'coach.title': 'Iron Coach',
  'coach.placeholder': 'Ask Iron Coach...',
  'coach.send': 'Send',
  'coach.thinking': 'The Iron Coach is thinking…',
  'coach.error': 'Failed to get a response. Try again.',
  'coach.welcome': "I'm The Iron Coach. No excuses. What do you need?",
  'coach.menu': 'Menu',
  'coach.clearChat': 'Delete History',
  'coach.clearing': 'Clearing...',
  'coach.clearConfirm': 'Delete all chat history? This cannot be undone.',
  'coach.freshStart': "Fresh start! 🔄 I'm ready to help you on your fitness journey. What would you like to work on? 💪",
  'coach.offlineAI': 'Offline AI Available',
  'coach.download': 'Download',
  'coach.pause': 'Pause',
  'coach.resume': 'Resume',
  'coach.cancel': 'Cancel',
  'coach.stopGenerating': 'Stop generating',
  'coach.fitnessFriend': 'Your fitness friend',
  'coach.remembersEverything': 'I remember everything',
  'coach.loadingHistory': 'Loading your history...',
  'coach.welcomeNew': "Hey! 👋 I'm **Iron Coach** — your personal fitness friend and coach. I'm here to help you crush your goals, stay accountable, and actually enjoy the journey. I remember everything about you, so every time we chat, we pick up right where we left off. How can I help you today? 💪",
  'coach.deleteHistory': 'Delete History',
  'coach.updateWeeklyPlan': 'Update Weekly Plan',
  'coach.deleteHistoryMsg': 'This will permanently delete all your conversation history with Iron Coach. Your weekly plan will remain unchanged.',
  'coach.updatePlanMsg': 'This will regenerate your weekly plan based on your latest fitness data, goals, and progress. Your current plan will be replaced.',
  'coach.delete': 'Delete',
  'coach.updatePlan': 'Update Plan',
  'coach.wipedClean': "**WIPED CLEAN.** 💀\n\nFresh start, no excuses. What are we fixing today? Nutrition? Training? Body composition?\n\nStop wasting time and TELL ME what you want! ⚡",
  'coach.mostlyWiped': "**Mostly wiped.** 💀\n\nSome data may remain. Refresh the app to see current state.\n\nWhat do you want to work on? ⚡",

  'offline.title': "You're offline",
  'offline.subtitle': 'Data will sync when connection is restored',
  'offline.syncing': 'Syncing',
  'offline.uploading': 'Uploading offline data...',
  'offline.pending': 'pending',
  'offline.willSync': 'Data will sync when connection is restored',

  'skipToContent': 'Skip to main content',

  'dashboard.bodyIntelligence': 'Body Intelligence',
  'dashboard.dailyActions': 'Daily Actions',
  'dashboard.progressMirror': 'Progress Mirror',
  'dashboard.timeline': "Today's Timeline",
  'dashboard.nutrition': 'Nutrition',
  'dashboard.hydration': 'Hydration',
  'dashboard.steps': 'Steps',
  'dashboard.workout': 'Workout',
  'dashboard.viewHistory': 'View History',

  'analytics.weight.trend': 'Weight Trend',
  'analytics.calories.trend': 'Calorie Trend',
  'analytics.workouts.trend': 'Workout Trend',
  'analytics.noData': 'Not enough data to show trends',

  'onboarding.welcome': 'Welcome to Progress Companion',
  'onboarding.goal.title': 'What is your primary goal?',
  'onboarding.units.title': 'Choose your units',
  'onboarding.complete': 'Get Started',
  'onboarding.appTitle': 'Progress Companion',
  'onboarding.purposeLine': 'Show what changed, why, and next step.',
  'onboarding.privacyLine': 'Privacy-first. Data stays private unless you share.',
  'onboarding.getStarted': 'Get started',
  'onboarding.aboutYou.heading': "Let's get to know you",
  'onboarding.aboutYou.subheading': 'This helps personalize your experience.',
  'onboarding.aboutYou.displayName': 'Display Name',
  'onboarding.aboutYou.displayNamePlaceholder': 'How should we call you?',
  'onboarding.aboutYou.optional': 'Optional',
  'onboarding.aboutYou.birthYear': 'Birth Year',
  'onboarding.aboutYou.sexAtBirth': 'Sex at Birth',
  'onboarding.aboutYou.height': 'Height (cm)',
  'onboarding.aboutYou.heightPlaceholder': 'e.g., 175',
  'onboarding.aboutYou.heightHelper': 'Height used for body-composition estimates.',
  'onboarding.aboutYou.continue': 'Continue',
  'onboarding.aboutYou.skip': 'Skip for now',
  'onboarding.validation.invalidBirthYear': 'Please enter a valid birth year',
  'onboarding.validation.tooYoung': 'You must be at least 13 years old',
  'onboarding.validation.heightTooShort': 'Height seems too short. Please check the value.',
  'onboarding.validation.heightTooTall': 'Height seems too tall. Please check the value.',
  'onboarding.validation.weightTooLow': 'Weight seems too low. Please check the value.',
  'onboarding.validation.weightTooHigh': 'Weight seems too high. Please check the value.',
  'onboarding.goal.heading': "What's your primary goal?",
  'onboarding.goal.subheading': "We'll tailor recommendations based on your goal.",
  'onboarding.goal.fatLoss': 'Fat Loss',
  'onboarding.goal.fatLossDesc': 'Reduce body fat while preserving muscle',
  'onboarding.goal.recomposition': 'Recomposition',
  'onboarding.goal.recompositionDesc': 'Build muscle while losing fat',
  'onboarding.goal.muscleGain': 'Muscle Gain',
  'onboarding.goal.muscleGainDesc': 'Build muscle mass and strength',
  'onboarding.goal.performance': 'Performance',
  'onboarding.goal.performanceDesc': 'Optimize athletic performance',
  'onboarding.goal.maintenance': 'Maintenance',
  'onboarding.goal.maintenanceDesc': 'Maintain current physique',
  'onboarding.goal.targetChange': 'Target Change',
  'onboarding.goal.approach': 'Approach',
  'onboarding.goal.setGoal': 'Set goal',
  'onboarding.goal.skip': 'Skip for now',
  'onboarding.baseline.heading': "Let's establish your baseline",
  'onboarding.baseline.subheading': 'Add your first data to start tracking progress.',
  'onboarding.baseline.logWeight': 'Log Weight',
  'onboarding.baseline.kg': 'kg',
  'onboarding.baseline.weightHelper': 'Weight (kg). Used for trend insights.',
  'onboarding.baseline.logged': 'Logged',
  'onboarding.baseline.progressPhoto': 'Progress Photo',
  'onboarding.baseline.upload': 'Upload',
  'onboarding.baseline.uploadAriaLabel': 'Upload progress photo',
  'onboarding.baseline.photoHelper': 'Stand 1.5m back, minimal bulky clothing. Front pose.',
  'onboarding.baseline.uploaded': 'Uploaded',
  'onboarding.baseline.weightRationale': 'User-entered weight for baseline',
  'onboarding.baseline.weightRecorded': 'Baseline weight recorded',
  'onboarding.baseline.addReminder': 'Add a weight or photo to activate full insights.',
  'onboarding.baseline.continue': 'Continue',
  'onboarding.baseline.skip': 'Skip for now',
  'onboarding.food.heading': 'Food preferences',
  'onboarding.food.subheading': 'This helps cultural swaps and food suggestions.',
  'onboarding.food.favoriteCuisines': 'Favorite Cuisines',
  'onboarding.food.dietaryPreferences': 'Dietary Preferences',
  'onboarding.food.allergies': 'Allergies & Intolerances',
  'onboarding.food.commonStaples': 'Common Staples',
  'onboarding.food.addLocalLater': 'Add local favorites later',
  'onboarding.food.addLocalDesc': "We'll suggest based on your location",
  'onboarding.food.continue': 'Continue',
  'onboarding.food.skip': 'Skip for now',
  'onboarding.cuisine.mediterranean': 'Mediterranean',
  'onboarding.cuisine.asian': 'Asian',
  'onboarding.cuisine.american': 'American',
  'onboarding.cuisine.mexican': 'Mexican',
  'onboarding.cuisine.indian': 'Indian',
  'onboarding.cuisine.middleEastern': 'Middle Eastern',
  'onboarding.diet.vegetarian': 'Vegetarian',
  'onboarding.diet.vegan': 'Vegan',
  'onboarding.diet.keto': 'Keto',
  'onboarding.diet.lowCarb': 'Low Carb',
  'onboarding.diet.highProtein': 'High Protein',
  'onboarding.diet.paleo': 'Paleo',
  'onboarding.allergy.gluten': 'Gluten',
  'onboarding.allergy.dairy': 'Dairy',
  'onboarding.allergy.nuts': 'Nuts',
  'onboarding.allergy.soy': 'Soy',
  'onboarding.allergy.eggs': 'Eggs',
  'onboarding.allergy.shellfish': 'Shellfish',
  'onboarding.staple.rice': 'Rice',
  'onboarding.staple.pasta': 'Pasta',
  'onboarding.staple.bread': 'Bread',
  'onboarding.staple.oats': 'Oats',
  'onboarding.staple.potatoes': 'Potatoes',
  'onboarding.staple.chicken': 'Chicken',
  'onboarding.finalTouches.heading': 'Final touches',
  'onboarding.finalTouches.subheading': 'Configure your experience preferences.',
  'onboarding.finalTouches.mealCamera': 'Enable meal camera scanner',
  'onboarding.finalTouches.mealCameraDesc': 'Scan food to log instantly',
  'onboarding.finalTouches.wearable': 'Connect wearable',
  'onboarding.finalTouches.wearableDesc': 'Sync activity automatically',
  'onboarding.finalTouches.photoReminders': 'Enable weekly photo reminders',
  'onboarding.finalTouches.photoRemindersDesc': 'Stay consistent with progress photos',
  'onboarding.finalTouches.coachingTone': 'Coaching Tone',
  'onboarding.finalTouches.preview': 'Preview',
  'onboarding.finalTouches.toneChangeNote': 'You can change tone anytime in Profile.',
  'onboarding.finalTouches.finish': 'Finish and open Home',
  'onboarding.tone.strict': 'Strict',
  'onboarding.tone.strictDesc': 'Direct, no-nonsense approach',
  'onboarding.tone.strictPreview': 'You missed protein by 15g. Fix it tomorrow.',
  'onboarding.tone.analytical': 'Analytical',
  'onboarding.tone.analyticalDesc': 'Data-driven insights',
  'onboarding.tone.analyticalPreview': 'Your protein was 15g below target. This may slow muscle synthesis by ~8%.',
  'onboarding.tone.supportive': 'Supportive',
  'onboarding.tone.supportiveDesc': 'Encouraging and positive',
  'onboarding.tone.supportivePreview': "Great effort today! Tomorrow let's try to hit that protein goal together.",
  'onboarding.tone.minimal': 'Minimal',
  'onboarding.tone.minimalDesc': 'Only essential updates',
  'onboarding.tone.minimalPreview': 'Protein: 135/150g',
  'onboarding.privacy.title': 'Privacy & Generated Content',
  'onboarding.privacy.description': 'Please review and accept our content policy to continue.',
  'onboarding.privacy.generatedImages': 'Generated images are illustrative and opt-in.',
  'onboarding.privacy.labelGenerated': 'We label generated items and exclude them from exports by default.',
  'onboarding.privacy.changeLater': 'You can change data sharing and export settings later.',
  'onboarding.privacy.agree': 'I agree',
  'onboarding.privacy.notNow': 'Not now',
  'onboarding.allSet.heading': "You're all set!",
  'onboarding.allSet.subheading': 'Do one now to get started',
  'onboarding.allSet.uploadPhoto': 'Upload Photo',
  'onboarding.allSet.logMeal': 'Log Meal',
  'onboarding.allSet.skip': 'Skip for now',
  'onboarding.allSet.skipNav': 'Skip',

  // Home page insights
  'home.insight.peakState': 'Your body is in a peak state today',
  'home.insight.solidProgress': 'Solid progress — keep the rhythm',
  'home.insight.startSmall': 'Every action counts. Start small.',
  'home.insight.ready': 'Ready when you are.',
  'home.insight.streak': '-day streak — keep it going!',
  'home.insight.incredibleStreak': 'Incredible -day streak!',
  'home.defaultGoalWarning': '⚠️ Using default goal. Set your goal in Profile for accurate scores.',
  'home.trendingLeaner': 'Trending leaner',
  'home.buildingStrength': 'Building strength',
  'home.stableProgress': 'Stable progress',
  'home.comingSoon': 'Coming Soon',
  'home.customTarget': 'Custom target',
  'home.autoTarget': 'Auto target',
  'home.startLogging': 'Start logging your meals',
  'home.excellentMomentum': 'Excellent momentum. Your body is responding well to your current routine.',
  'home.steadyProgress': 'Steady progress. Focus on protein timing for better recovery.',
  'home.smallWins': 'Start with small wins. Even a short walk moves you forward.',
  'home.noWorkoutToday': 'No workout today',
  'home.workoutCalories': 'Workout: {calories} cal burned',
  'home.goalDefault': 'Goal: using default (maintenance)',
  'home.goalUserDefined': 'Goal: user-defined',
  'home.refreshError': 'Some data failed to refresh.',
  'home.refreshErrorConnection': 'Failed to refresh data. Please check your connection.',
  'home.refreshErrorPartial': 'Some data failed to refresh.',
  'home.refreshErrorUnexpected': 'An unexpected error occurred. Please try again.',
  'home.over': 'OVER',
  'home.low': 'LOW',
  'home.kcalOverGoal': '{value} kcal over goal',
  'home.kcalRemaining': '{value} kcal remaining',
  'home.dailyGoal': 'of {value} kcal daily goal',
  'home.protein': 'Protein',
  'home.carbs': 'Carbs',
  'home.fat': 'Fat',
  'home.todaysFuel': "Today's Fuel",
  'home.experiment.activeLabel': 'Active Experiment',
  'home.experiment.dayOf': 'Day {current} of {total}',
  'home.experiment.daysLeft': '{n} days left',
  'home.experiment.progress': 'Progress',
  'home.experiment.complete': 'Complete',
  'home.experiment.viewDetails': 'View Details',
  'home.experiment.category.nutrition': 'Nutrition',
  'home.experiment.category.training': 'Training',
  'home.experiment.category.habit': 'Habit',
  'home.experiment.justStarted': 'Just started — keep it up!',
  'home.experiment.almostDone': 'Almost there — finish strong!',
  'home.score.excellent': 'Excellent',
  'home.score.good': 'Good',
  'home.score.gettingStarted': 'Getting Started',
  'home.score.noData': 'No Data Yet',
  'home.score.dayStreak': 'day streak',
  'home.popup.whatRingMeans': 'What this ring means',
  'home.popup.ringFillsDescription': "Your ring fills up as you log meals, workouts, and water. The fuller the ring, the better you're supporting your body today.",
  'home.popup.tapOutsideToClose': 'Tap outside to close',
  'home.info.whatIsBodyIntelligence': 'What is Body Intelligence?',
  'home.info.holisticDescription': "A holistic score (0-100) reflecting how well you're supporting your body's needs. Combines nutrition, hydration, activity, and consistency.",
  'home.info.scoreFactors': 'Score factors:',
  'home.info.nutritionCalorieProtein': 'Nutrition — calorie & protein',
  'home.info.hydrationWaterIntake': 'Hydration — water intake',
  'home.info.activityWorkoutCalories': 'Activity — workout calories',
  'home.info.streakConsecutiveDays': 'Streak — consecutive days',
  'home.info.weightsAdaptGoal': 'Weights adapt based on your primary goal.',
  'home.hydration.tooMuch': 'too much!',
  'home.hydration.drinkMore': 'drink more!',
  'home.hydration.glasses': 'glasses',
  'home.insight.aiInsight': 'AI Insight',
  'home.insight.confidenceHigh': 'High',
  'home.insight.confidenceMed': 'Med',
  'home.insight.confidenceLow': 'Low',
  'home.insight.aiModel': 'AI Model',
  'home.insight.ruleBased': 'Rule-based',
  'home.insight.recorded': 'Recorded',
  'home.insight.dataSourcesUsed': 'Data sources used',
  'home.insight.howDerivedAi': 'How derived: Generated from your workout, nutrition, and body data using AI',
  'home.insight.howDerivedRule': 'How derived: Based on your activity patterns and training data',
  'home.insight.detailedInsights': 'Detailed insights',
  'home.provenance.hydration': 'Hydration',
  'home.provenance.workoutCalBurned': 'Workout',
  'home.provenance.proteinAvg': 'Protein',
  'home.provenance.goalLabel': 'Goal',
  'home.progressMirror.title': 'Progress Mirror',
  'home.progressMirror.evolution': '30-day evolution',
  'home.progressMirror.evolving': 'Evolving',
  'home.soon': 'Soon',
  'home.tapToLogMeals': 'Tap to log meals',
  // Workouts Page
  'workouts.readyToTrack': 'Ready to track your workout?',
  'workouts.autoPauseGps': 'Auto-pause enabled • GPS tracking active',
  'workouts.bleHeartRate': 'BLE Heart Rate',
  'workouts.connected': 'Connected',
  'workouts.optional': 'Optional',
  'workouts.photoAttach': 'Photo Attach',
  'workouts.duringWorkout': 'During workout',
  'workouts.routeFollowing': 'Route Following',
  'workouts.liveMap': 'Live map',
  'workouts.offlineReady': 'Offline Ready',
  'workouts.cachedMaps': 'Cached maps',
  'workouts.controlsLocked': 'Controls locked',
  'workouts.tapToLock': 'Tap to lock',
  'workouts.connecting': 'Connecting...',
  'workouts.tapToPair': 'Tap to pair via Bluetooth',
  'workouts.run': 'Run',
  'workouts.ride': 'Ride',
  'workouts.walk': 'Walk',
  'workouts.hike': 'Hike',
  'workouts.swim': 'Swim',
  'workouts.other': 'Other',
  'workouts.route': 'Route',
  'workouts.bestPace': 'Best Pace',
  'workouts.maxSpeed': 'Max Speed',
  'workouts.elevationLoss': 'Elevation Loss',
  'workouts.trainingLoad': 'Training Load',
  'workouts.device': 'Device',
  'workouts.personalRecord': 'Personal Record!',
  'workouts.rating': 'Rating',
  'workouts.close': 'Close',
  'workouts.cameraUnavailable': 'Camera not available. Please check permissions.',
  'workouts.startingCamera': 'Starting camera...',
  'workouts.processing': 'Processing...',
  'workouts.uploadPhoto': 'Upload Photo',
  'workouts.limitReached': 'Limit reached',
  'workouts.maxPhotosAllowed': 'Maximum {max} photos allowed',
  'workouts.addPhotosReminder': 'Add photos to remember your workout',
  'workouts.offlineSaveMsg': "You're offline — workout will be saved locally and synced later",
  'workouts.savingWorkout': 'Saving workout...',
  'workouts.workoutSaved': 'Workout saved!',
  'workouts.savedOffline': 'Saved offline — will sync when connected',
  'workouts.workoutFallback': 'Workout',
  'workouts.today': 'Today',
  'workouts.yesterday': 'Yesterday',
  'workouts.justNow': 'Just now',
  'workouts.minutesAgo': '{n}m ago',
  'workouts.hoursAgo': '{n}h ago',
  'workouts.daysAgo': '{n}d ago',
  'workouts.unknownDate': 'Unknown date',
  'workouts.invalidDate': 'Invalid date',
  'workouts.greeting.morning1': 'Good morning, {name}!',
  'workouts.greeting.morning2': 'Rise and shine, {name}!',
  'workouts.greeting.afternoon1': 'Good afternoon, {name}!',
  'workouts.greeting.afternoon2': 'Hey {name}!',
  'workouts.greeting.evening1': 'Good evening, {name}!',
  'workouts.greeting.evening2': 'End your day strong, {name}!',
  'workouts.greeting.night1': 'Night owl session, {name}?',
  'workouts.greeting.night2': 'Burning midnight oil, {name}?',
  'workouts.timeOfDay.morning': 'morning',
  'workouts.timeOfDay.afternoon': 'afternoon',
  'workouts.timeOfDay.evening': 'evening',
  'workouts.timeOfDay.night': 'night',
  'workouts.kcal': 'kcal',
  'workouts.photoSaved': 'Saved · {n} photo{plural}',
  'workouts.photoAlt': 'Workout photo {n}',
  // Analytics/Intelligence Page
  'analytics.title': 'Intelligence',
  'analytics.loading': 'Loading your data...',
  'analytics.welcome': 'Welcome to Your Intelligence Hub',
  'analytics.startTracking': 'Start tracking your progress to see personalized insights here.',
  'analytics.weight': 'Weight',
  'analytics.bodyFat': 'Body Fat',
  'analytics.leanMass': 'Lean Mass',
  'analytics.calories': 'Calories',
  'analytics.training': 'Training',
  'analytics.recovery': 'Recovery',
  'analytics.metric': 'Metric',
  'analytics.trackBodyWeight': 'Track body weight',
  'analytics.fatPercentage': 'Fat percentage',
  'analytics.muscleMass': 'Muscle mass',
  'analytics.dailyIntake': 'Daily intake',
  'analytics.workoutActivity': 'Workout activity',
  'analytics.calorieBalance': 'Calorie Balance',
  'analytics.logMoreData': 'Log more data',
  'analytics.weightStable': 'Weight is Stable',
  'analytics.weightUp': 'Weight Trending Upward',
  'analytics.weightDown': 'Weight Trending Downward',
  'analytics.bodyFatDown': 'Body Fat Decreasing',
  'analytics.bodyFatUp': 'Body Fat Increasing',
  'analytics.bodyFatStable': 'Body Fat Stable',
  'analytics.buildingMuscle': 'Building Muscle',
  'analytics.muscleDeclining': 'Muscle Mass Declining',
  'analytics.muscleMaintained': 'Muscle Maintained',
  'analytics.calorieIntake': 'Your Calorie Intake',
  'analytics.trainingActivity': 'Your Training Activity',
  'analytics.recoveryStatus': 'Your Recovery Status',
  'analytics.performanceIntelligence': 'Performance Intelligence',
  'analytics.dataPointDetails': 'Data Point Details',
  'analytics.sleep': 'Sleep',
  'analytics.water': 'Water',
  'analytics.tapChartBreakdown': 'Tap any chart point to see detailed breakdown',
  'analytics.close': 'Close',
  'analytics.trendLine': 'Trend Line',
  'analytics.trendLineDesc': 'Smooths out daily fluctuations to show overall direction',
  'analytics.on': 'On',
  'analytics.off': 'Off',
  'analytics.cachedData': 'Cached Data',
  'analytics.viewingCachedData': "You're viewing cached analytics data",
  'analytics.trend.increasing': 'Increasing',
  'analytics.trend.growing': 'Growing',
  'analytics.trend.rising': 'Rising',
  'analytics.trend.decreasing': 'Decreasing',
  'analytics.trend.declining': 'Declining',
  'analytics.trend.dropping': 'Dropping',
  'analytics.trend.stableLabel': 'Stable',
  'analytics.aiInsight': 'AI Insight',
  'analytics.restRecovery': 'Rest & recovery',
  'analytics.selectToAnalyze': 'Select what to analyze:',
  'analytics.loadingData': 'Loading data...',
  'analytics.noDataYet': 'No {metric} data yet',
  'analytics.addMeasurements': 'Add measurements to see your progress',
  'analytics.range': 'Range',
  'analytics.insight.weightUp': 'Your weight has increased recently. If your goal is fat loss, consider slightly reducing calories or increasing activity.',
  'analytics.insight.weightDown': "Great progress! Your weight is trending down. Keep maintaining your current routine.",
  'analytics.insight.weightStable': "Your weight is stable. This is good if you're in maintenance phase, or adjust intake if you want change.",
  'analytics.insight.bodyFatDown': "Excellent! Your body fat percentage is decreasing, meaning you're losing fat while preserving muscle.",
  'analytics.insight.bodyFatUp': 'Body fat has increased slightly. Focus on whole foods and consistent exercise to get back on track.',
  'analytics.insight.bodyFatStable': 'Body fat is stable. To change this, adjust your nutrition or training intensity.',
  'analytics.insight.leanMassUp': "You're building muscle! Keep up the great work with your training and protein intake.",
  'analytics.insight.leanMassDown': "Muscle mass may be decreasing. Ensure you're eating enough protein and training consistently.",
  'analytics.insight.leanMassStable': 'Muscle mass is maintained. To build more, focus on progressive overload in training and adequate nutrition.',
  'analytics.insight.caloriesAvg': "You're averaging {calories} calories per day. Track consistently to see patterns and optimize your nutrition.",
  'analytics.insight.trainingCount': "You've completed {count} workouts. Consistency is key to reaching your fitness goals!",
  'analytics.insight.trainingNone': 'Start logging workouts to track your training progress and see patterns over time.',
  'analytics.insight.recovery': 'Recovery is essential for progress. Track your sleep, rest days, and how you feel to optimize performance.',
  'analytics.insight.default': 'Track your progress consistently to unlock personalized insights about your fitness journey.',
  'analytics.explanation.weight': 'Your body weight over time. Tracking weekly helps identify trends rather than daily fluctuations.',
  'analytics.explanation.bodyFat': "The percentage of your body that is fat mass. Lower isn't always better — healthy ranges vary by gender and goals.",
  'analytics.explanation.leanMass': "Everything in your body that isn't fat: muscles, bones, organs, and water. Increasing this means you're building muscle!",
  'analytics.explanation.calories': 'Energy from food you consume daily. Matching intake to your goals is key for fat loss, muscle gain, or maintenance.',
  'analytics.explanation.training': 'Your workout activity over time. Consistency matters more than intensity — aim for regular exercise each week.',
  'analytics.explanation.recovery': 'How well your body bounces back after workouts. Good recovery means better performance and fewer injuries.',
  'analytics.explanation.default': 'Select a metric above to see detailed insights about your progress.',
  'analytics.bodyComposition': 'Body Composition',
  'analytics.weightProgress': 'Weight & Progress',
  'analytics.noBodyData': 'No body data yet',
  'analytics.logWeightToTrack': 'Log your weight to track progress',
  'analytics.currentKg': 'Current (kg)',
  'analytics.trend': 'Trend',
  'analytics.losing': 'Losing',
  'analytics.gaining': 'Gaining',
  'analytics.progress': 'Progress',
  'analytics.lostWeight': "You've lost {weight}kg. Keep up the great work!",
  'analytics.gainedWeight': 'Weight increased by {weight}kg. Review your nutrition goals.',
  'analytics.weightStableMsg': 'Weight is stable. Consistency is key to reaching your goals.',
  'analytics.nutritionAnalysis': 'Nutrition Analysis',
  'analytics.yourEatingHabits': 'Your Eating Habits',
  'analytics.noNutritionData': 'No nutrition data yet',
  'analytics.logMealsProgress': 'Start logging your meals to see how your nutrition affects your progress',
  'analytics.dailyAverage': 'Daily Average:',
  'analytics.caloriesUnit': 'calories',
  'analytics.proteinIntake': 'Protein Intake',
  'analytics.proteinIntakeTip': 'Protein helps build and maintain muscle',
  'analytics.carbTiming': 'Carb Timing',
  'analytics.carbTimingTip': 'Eating carbs around workouts for energy',
  'analytics.fatQuality': 'Fat Quality',
  'analytics.fatQualityTip': 'Choosing healthy fats from whole foods',
  'analytics.metabolicStability': 'Metabolic Stability',
  'analytics.avgKcalPerDay': 'Avg {calories} kcal • {protein}g protein per day',
  'analytics.calorieBalanceTip': 'How close you are to your daily calorie target',
  'analytics.dailyAverageSummary': '{calories} calories, {protein}g protein, {carbs}g carbs, {fat}g fat',
  'analytics.trainingOverview': 'Training Overview',
  'analytics.yourWorkouts': 'Your Workouts',
  'analytics.noWorkoutsLogged': 'No workouts logged yet',
  'analytics.startTrackingWorkouts': 'Start tracking your workouts to see your training progress',
  'analytics.totalLabel': 'Total:',
  'analytics.workoutsMinutesAvg': '{workouts} workouts · {duration} minutes · {avg} min average',
  'analytics.trainingVolume': 'Training Volume',
  'analytics.units': 'units',
  'analytics.totalWorkload': 'Total workload across all workouts',
  'analytics.recoveryScore': 'Recovery Score',
  'analytics.howWellRecover': 'How well your body recovers',
  'analytics.overtrainingRadar': 'Overtraining Radar',
  'analytics.balanced': 'Balanced',
  'analytics.radarVolume': 'Volume',
  'analytics.radarRecovery': 'Recovery',
  'analytics.radarSleep': 'Sleep',
  'analytics.radarCalories': 'Calories',
  'analytics.radarStress': 'Stress',
  // Profile Page
  'profile.editProfile': 'Edit Profile',
  'profile.moreOptions': 'More Options',
  'profile.settings': 'Settings',
  'profile.signOut': 'Sign Out',
  'profile.resetEverything': 'Reset Everything',
  'profile.deleteAccount': 'Delete Account',
  'profile.uploadAvatar': 'Upload avatar',
  'profile.changeAvatar': 'Change avatar',
  'profile.yourName': 'Your name',
  'profile.currentWeight': 'Current Weight',
  'profile.targetWeight': 'Target Weight',
  'profile.gender': 'Gender',
  'profile.dailyCalorieTarget': 'Daily Calorie Target',
  'profile.autoCalculation': 'Leave empty for smart auto-calculation',
  'profile.excellent': 'Excellent!',
  'profile.goodProgress': 'Good progress',
  'profile.keepTracking': 'Keep tracking!',
  'profile.consistency': 'Consistency',
  'profile.progressPhotos': 'Progress Photos',
  'profile.addPhoto': 'Add Photo',
  'profile.bodyComposition': 'Body Composition',
  'profile.streak': 'Streak',
  'profile.days': 'days',
  'profile.level': 'Level',
  'profile.buildingHabits': 'Building better habits, one day at a time',
  'profile.xpProgress': 'XP Progress',
  'profile.myAccount': 'My Account',
  'profile.improving': 'improving',
  'profile.stable': 'stable',
  'profile.declining': 'declining',
  'profile.weightTrendingDown': 'Weight trending downward',
  'profile.weightTrendingUp': 'Weight trending upward',
  'profile.keepLogging': 'Keep logging your meals and workouts to see your evolution insights.',
  'profile.trainingStats': 'Training Stats',
  'profile.workouts': 'Workouts',
  'profile.daysTracked': 'Days Tracked',
  'profile.consistencyScore': 'Consistency Score',
  'profile.consistencyExcellent': 'Excellent! Tracking almost every day.',
  'profile.consistencyGood': 'Good progress! Keep building the habit.',
  'profile.consistencyBuilding': 'Building habits. Try to track daily.',
  'profile.consistencyStart': 'Start tracking meals, workouts, or weight to build consistency.',
  'profile.identitySnapshot': 'Identity Snapshot',
  'profile.export': 'Export',
  'profile.totalXP': 'Total XP',
  'profile.nutritionScore': 'Nutrition Score',
  'profile.photos': 'Photos',
  'profile.meals': 'Meals',
  'profile.excellentTracking': 'Excellent! Tracking almost every day.',
  'profile.goodProgressHabit': 'Good progress! Keep building the habit.',
  'profile.buildingHabitsDaily': 'Building habits. Try to track daily.',
  'profile.startTracking': 'Start tracking meals, workouts, or weight to build consistency.',
  'profile.resetSuccess': 'App reset successfully!',
  'profile.resetSuccessDesc': 'All your data has been cleared.',
  'profile.resetFailed': 'Failed to reset app',
  'profile.resetFailedRetry': 'Failed to reset app. Please try again.',
  'profile.deleteAccountSuccess': 'Account deleted successfully',
  'profile.deleteAccountSuccessDesc': 'Your account and all data have been permanently removed.',
  'profile.deleteAccountFailed': 'Failed to delete account',
  'profile.deleteAccountFailedRetry': 'Failed to delete account. Please try again.',
  'profile.journeyToday': "Here's your journey today.",
  'profile.resetApp': 'Reset App?',
  'profile.resetAppDesc': 'This will permanently delete all your fitness data including meals, workouts, progress photos, measurements, and goals. Your account will remain, but all data will be cleared. This action cannot be undone.',
  'profile.resetting': 'Resetting...',
  'profile.deleteItem.profile': 'Your profile and settings',
  'profile.deleteItem.meals': 'All meals and nutrition logs',
  'profile.deleteItem.workouts': 'All workouts and exercise data',
  'profile.deleteItem.photos': 'Progress photos and measurements',
  'profile.deleteItem.goals': 'Goals and achievements',
  'profile.deleteCannotUndo': 'This action cannot be undone.',
  'profile.deleteNeedNewAccount': 'You will need to create a new account to use the app again.',
  'profile.bodyFatEstimatedAt': 'body fat estimated at',
  'profile.excellentConsistency': 'excellent consistency',
  'profile.steadyProgressEvolution': 'steady progress',
  'profile.keepLoggingEvolution': 'Keep logging your meals and workouts to see your evolution insights.',
  'profile.stayConsistentTracking': 'Stay consistent with your tracking.',
  'profile.aiEvolutionSummary': 'AI Evolution Summary',
  'profile.milestones': 'Milestones',
  'profile.achieved': 'achieved',
  'profile.loadingMilestones': 'Loading milestones…',
  'profile.goalArchitecture': 'Goal Architecture',
  'profile.primaryGoalLabel': 'Primary Goal',
  'profile.custom': 'Custom',
  'profile.auto': 'Auto',
  'profile.proteinTarget': 'Protein target',
  'profile.workoutDaysPerWeek': 'workout days/week',
  'profile.aiBodyComposition': 'AI Body Composition',
  'profile.setup': 'Setup',
  'profile.uploadToEnableAnalysis': 'Upload progress photos to enable body composition analysis',
  'profile.uploadForEstimates': 'Upload progress photos to get AI-powered body composition estimates',
  'profile.update': 'Update',
  'profile.photoPoweredEstimation': 'Photo-powered estimation with confidence',
  'profile.bodyFat': 'Body Fat',
  'profile.estimatedRange': 'Estimated Range',
  'profile.muscleTone': 'Muscle Tone',
  'profile.aiEstimationFromPhotos': 'AI estimation from uploaded photos',
  'profile.transformationArchive': 'Transformation Archive',
  'profile.upload': 'Upload',
  'profile.loadingPhotos': 'Loading photos…',
  'profile.uploadForAnalysis': 'Upload progress photos for AI body composition analysis.',
  'profile.uploadFirstPhoto': 'Upload your first photo',
  'profile.viewAll': 'View all',
  'profile.category.nutrition': 'Nutrition',
  'profile.category.training': 'Training',
  'profile.category.habit': 'Habit',
  'profile.microExperiments': 'Micro-Experiments',
  'profile.activeLabel': 'Active',
  'profile.experimentsReady': 'experiments ready',
  'profile.aiPoweredExperiments': 'AI-powered experiments tailored to your goals',
  'profile.generating': 'Generating...',
  'profile.generate': 'Generate',
  'profile.activeExperiment': 'Active Experiment',
  'profile.left': 'left',
  'profile.timeProgress': 'Time Progress',
  'profile.dailyActions': 'Daily Actions',
  'profile.completing': 'Completing...',
  'profile.markAsCompleted': 'Mark as Completed',
  'profile.done': 'Done',
  'profile.whatYouWillDo': "What you'll do:",
  'profile.starting': 'Starting...',
  'profile.completed': 'Completed',
  'profile.oneAtATime': 'One at a time',
  'profile.startExperiment': 'Start Experiment',
  'profile.loadingExperiments': 'Loading experiments…',
  'profile.noExperiments': 'No experiments yet',
  'profile.tapGenerateAbove': 'Tap Generate above to create personalized experiments based on your goals',
  'profile.tapForDetailsOneActive': 'Tap an experiment to see full details • Only one active experiment at a time',
  'profile.dayExperiment': 'day experiment',
  'profile.expectedOutcome': 'Expected Outcome',
  'profile.whyItWorks': 'Why It Works',
  'profile.tipsForSuccess': 'Tips for Success',
  'profile.startThisExperiment': 'Start This Experiment',
  'profile.completeCurrentFirst': 'Complete current experiment first',
  'profile.progressPhoto': 'Progress Photo',
  'profile.photoStoredSecurely': 'Photo stored securely',
  'profile.date': 'Date',
  'profile.bodyWeight': 'Body Weight',
  'profile.bmi.severelyUnderweight': 'Severely Underweight',
  'profile.bmi.underweight': 'Underweight',
  'profile.bmi.normalWeight': 'Normal Weight',
  'profile.bmi.overweight': 'Overweight',
  'profile.bmi.obese1': 'Obese (Class I)',
  'profile.bmi.obese2': 'Obese (Class II)',
  'profile.bmi.obese3': 'Obese (Class III)',
  'profile.range': 'Range',
  'profile.muscleMass': 'Muscle Mass',
  'profile.estimatedLeanMass': 'Estimated Lean Mass',
  'profile.leanMassDescription': 'Based on body weight minus estimated body fat',
  'profile.detectedChanges': 'Detected Changes',
  'profile.notes': 'Notes',
  'profile.visionLanguageModel': 'Vision-Language Model',
  'profile.bodyCompositionFromPhoto': 'Body composition estimated from photo analysis',
  'profile.aiEstimatesDisclaimer': 'AI estimates are approximations. For accurate measurements, consult a healthcare professional or use DEXA scans.',
  'profile.highlightedPhoto': 'Highlighted Photo',
  'profile.deletePhoto': 'Delete Photo',
  'profile.deleteThisPhoto': 'Delete this photo?',
  'profile.deletePhotoDesc': 'This photo and its AI analysis data (body fat estimate, weight, notes) will be permanently deleted. This action cannot be undone.',
  'profile.deleting': 'Deleting...',
  'profile.deletePermanently': 'Delete Permanently',
  'profile.allPhotos': 'All Photos',
  'profile.tapToViewDetails': 'Tap a photo to view details',
  'profile.selectImageFile': 'Please select an image file',
  'profile.imageLessThan2MB': 'Image must be less than 2MB',
  'profile.avatarUpdated': 'Avatar updated!',
  'profile.avatarUploadFailed': 'Failed to upload avatar',
  'profile.currentWeightRequiredToast': 'Current weight is required',
  'profile.currentWeightRequiredDesc': 'Please enter your current weight to calculate accurate calorie targets.',
  'profile.goalWeightMismatch': 'Goal and target weight mismatch',
  'profile.adjustGoalOrWeight': 'Please adjust goal or target weight.',
  'profile.validation.targetWeightRange': 'Target weight should stay between 30kg and 300kg for safe planning.',
  'profile.validation.fatLossTargetAbove': 'For Fat Loss, target should be below your current weight',
  'profile.validation.muscleGainTargetBelow': 'For Muscle Gain, target should be above your current weight',
  'profile.validation.maintenanceClose': 'Maintenance works best with target weight close to current (±2kg). Use Fat Loss or Muscle Gain for bigger changes.',
  'profile.validation.recompositionClose': 'Recomposition works best within ±5kg from current weight. Use Fat Loss/Muscle Gain for larger changes.',
  'profile.tapToChangePhoto': 'Tap to change photo',
  'profile.displayName': 'Display Name *',
  'profile.emailLabel': 'Email',
  'profile.emailCannotBeChanged': 'Email cannot be changed',
  'profile.currentWeightLabel': 'Current Weight *',
  'profile.weightPlaceholder': 'e.g., 70',
  'profile.currentWeightRequired': 'Current weight is required.',
  'profile.heightCm': 'Height (cm)',
  'profile.heightPlaceholder': 'e.g., 175',
  'profile.selectPlaceholder': 'Select...',
  'profile.male': 'Male',
  'profile.female': 'Female',
  'profile.birthDate': 'Birth Date',
  'profile.biologicalSex': 'Biological Sex',
  'profile.activity.sedentaryDesc': 'Sedentary (little or no exercise)',
  'profile.activity.lightDesc': 'Light (1-3 days/week)',
  'profile.activity.moderateDesc': 'Moderate (3-5 days/week)',
  'profile.activity.activeDesc': 'Active (6-7 days/week)',
  'profile.activity.veryActiveDesc': 'Very Active (intense daily)',
  'profile.targetWeightKg': 'Target Weight (kg)',
  'profile.dailyCalories': 'Daily Calories',
  'profile.autoCalc': 'Auto-calc',
  'profile.leaveEmptyAutoCalc': 'Leave empty for smart auto-calculation',
  'profile.aiCalcDescription': 'Leave empty for AI-calculated calories based on your profile, activity & goal.',
  'profile.customMacroTargets': 'Custom Macro Targets',
  'profile.overrideMacros': 'Override auto-calculated protein, carbs & fat',
  'profile.macroAutoCalcDescription': 'Leave any field empty for doctor-level auto-calculation based on your body metrics, activity level & goal. Our algorithm uses the Mifflin-St Jeor equation with goal-specific macronutrient partitioning.',
  'profile.proteinG': 'Protein (g)',
  'profile.proteinTip.fatLoss': 'High protein preserves muscle',
  'profile.proteinTip.muscleGain': 'Critical for muscle synthesis',
  'profile.proteinTip.recomposition': 'High for simultaneous goals',
  'profile.proteinTip.maintenance': 'Supports lean body mass',
  'profile.autoCalcProteinExample': 'Auto-calc (e.g. 150g)',
  'profile.gPerDay': 'g/day',
  'profile.carbsG': 'Carbs (g)',
  'profile.carbsTip.fatLoss': 'Lower carbs accelerate fat loss',
  'profile.carbsTip.muscleGain': 'Fuels intense training sessions',
  'profile.carbsTip.default': 'Primary energy source',
  'profile.autoCalcCarbsExample': 'Auto-calc (e.g. 250g)',
  'profile.fatG': 'Fat (g)',
  'profile.fatTip.fatLoss': 'Essential for hormone health',
  'profile.fatTip.muscleGain': 'Supports testosterone & recovery',
  'profile.fatTip.default': 'Essential fatty acids & vitamins',
  'profile.autoCalcFatExample': 'Auto-calc (e.g. 65g)',
  'profile.estimatedMacroSplit': 'Estimated Macro Split',
  'profile.saveChanges': 'Save Changes',
  'profile.photoDeleted': 'Photo deleted',
  'profile.couldNotDeletePhoto': 'Could not delete photo. Please try again.',
  'profile.sessionExpired': 'Your session has expired. Please sign in again.',
  'profile.noDeletePermission': 'You do not have permission to delete this photo.',
  'profile.tooManyRequests': 'Too many requests. Please wait a moment and try again.',
  'profile.serverError': 'Server error. Please try again later.',
  'profile.networkError': 'Network error',
  'profile.checkConnection': 'Check your internet connection and try again.',
  'profile.deleteFailed': 'Delete failed',
  'profile.experimentsGenerated': 'experiments generated!',
  'profile.basedOnGoalsHabits': 'Based on your goals and habits.',
  'profile.noNewExperiments': 'No new experiments generated',
  'profile.tryCompleteFirst': 'Try completing existing experiments first, then generate new ones.',
  'profile.failedGenerateExperiments': 'Failed to generate experiments',
  'profile.failedCompleteExperiment': 'Failed to complete experiment',
  'profile.experimentCompleted': 'Experiment completed! 🎉',
  'profile.generatingNewExperiments': 'Great job! Generating new personalized experiments...',
  'profile.completedOnTime': '🎯 Completed on time — full reward!',
  'profile.completedEarly': 'Completed early — partial reward. Next time try to finish on time for more!',
  'profile.failedCompleteExperimentRetry': 'Failed to complete experiment. Please try again.',
  'profile.activeExperimentExists': 'Active experiment exists',
  'profile.experimentAlreadyInProgress': 'You already have an experiment in progress.',
  'profile.failedStartExperiment': 'Failed to start experiment',
  'profile.experimentStarted': 'Experiment started!',
  'profile.experimentStartedDesc': 'days to complete. Good luck!',
  'profile.failedStartExperimentRetry': 'Failed to start experiment. Please try again.',
  'profile.goalUpdated': 'Goal updated!',
  'profile.goalUpdatedDesc': 'Your primary goal has been updated.',
  'profile.failedUpdateGoal': 'Failed to update goal',
  'profile.failedUpdateGoalRetry': 'Failed to update goal. Please try again.',
  'profile.profileUpdated': 'Profile updated!',
  'profile.profileUpdatedDesc': 'Your profile has been saved successfully.',
  'profile.profileUpdateFailed': 'Failed to update profile',
  'profile.pleaseTryAgain': 'Please try again.',
  'profile.profileUpdateFailedRetry': 'Failed to update profile. Please try again.',
  'profile.failedToLoadProfile': 'Failed to load profile',
  'profile.defaultName': 'User',
  'profile.xp': 'XP',
  'profile.ai': 'AI',
  'profile.bf': 'BF',
  'profile.kg': 'kg',
  'profile.bmi': 'BMI',
  'profile.target': 'Target',
  'profile.notAvailable': '--',
  'profile.deleteAccount.warning': 'This will',
  'profile.deleteAccount.permanentlyDelete': 'permanently delete your account',
  'profile.deleteAccount.allDataIncluding': 'and ALL associated data including:',
  'profile.macroOverrideDesc': 'Override auto-calculated protein, carbs & fat',
  'profile.macroInfoBanner': 'Leave any field empty for doctor-level auto-calculation based on your body metrics, activity level & goal. Our algorithm uses the Mifflin-St Jeor equation with goal-specific macronutrient partitioning.',
  'profile.proteinLabel': 'Protein (g)',
  'profile.carbsLabel': 'Carbs (g)',
  'profile.fatLabel': 'Fat (g)',
  'profile.adjustGoal': 'Adjust Goal',
  'profile.adjustGoalDesc': 'Update your fitness goals and targets',
  'profile.current': 'Current',
  'profile.editProfileDesc': 'Update your profile information',
  'profile.errors.fetchFailed': 'Failed to fetch profile',
  'profile.errors.nonJsonResponse': 'Server returned non-JSON response. Please try again.',
  'profile.at': 'at',
  'common.unknownError': 'Unknown error',
  'notifications.errors.fetchFailed': 'Failed to fetch notifications',
  'notifications.errors.loadFailed': 'Failed to load notifications',
  'notifications.errors.markReadFailed': 'Failed to mark all as read',

  'notifications.title': 'Notifications',
  'notifications.unread': 'unread',
  'notifications.allCaughtUp': 'All caught up!',
  'notifications.markAllRead': 'Mark all read',
  'notifications.noNotifications': 'No notifications yet',
  'notifications.willNotifyDesc': "We'll notify you when something important happens",

  // Iron Coach Tabs
  'coach.tabs.progress': 'Progress',
  'coach.tabs.planner': 'Planner',
  'coach.tabs.chat': 'Chat',
  'coach.progress.subtitle': 'Track your strength gains',
  'coach.planner.subtitle': 'Your weekly training plan',

  // Progress Tracker (Weight)
  'progress.muscle.chest': 'Chest',
  'progress.muscle.back': 'Back',
  'progress.muscle.shoulders': 'Shoulders',
  'progress.muscle.biceps': 'Biceps',
  'progress.muscle.triceps': 'Triceps',
  'progress.muscle.legs': 'Legs',
  'progress.muscle.glutes': 'Glutes',
  'progress.muscle.core': 'Core',
  'progress.muscle.calves': 'Calves',
  'progress.muscle.forearms': 'Forearms',
  'progress.muscle.fullBody': 'Full Body',
  'progress.muscle.other': 'Other',
  'progress.effort.easy': 'Easy',
  'progress.effort.moderate': 'Moderate',
  'progress.effort.hard': 'Hard',
  'progress.effort.max': 'Max',
  'progress.effort.failure': 'Failure',
  'progress.stats.volume': 'Volume',
  'progress.stats.sets': 'Sets',
  'progress.stats.reps': 'Reps',
  'progress.stats.prs': 'PRs',
  'progress.stats.volumeDesc': 'sets × reps × weight',
  'progress.week': 'Week',
  'progress.noLogs': 'No logs this week',
  'progress.tapToLog': 'Tap + to log your first exercise',
  'progress.maxWeight': 'Max',
  'progress.est1rm': 'Est. 1RM',
  'progress.totalSets': 'Total Sets',
  'progress.entry': 'entry',
  'progress.entries': 'entries',
  'progress.recentPRs': 'Recent Personal Records',
  'progress.pr.weight': 'Weight PR',
  'progress.pr.volume': 'Volume PR',
  'progress.pr.reps': 'Rep PR',
  'progress.pr.est1rm': 'Est. 1RM PR',
  'progress.pr.sets': 'Sets PR',
  'progress.logExercise': 'Log Exercise',
  'progress.editEntry': 'Edit Entry',
  'progress.form.exercise': 'Exercise',
  'progress.form.muscleGroup': 'Muscle Group',
  'progress.form.weightKg': 'Weight (kg)',
  'progress.form.maxWeightKg': 'Max Weight (kg)',
  'progress.form.minWeightKg': 'Min Weight (kg)',
  'progress.form.reps': 'Reps',
  'progress.form.sets': 'Sets',
  'progress.form.rpe': 'RPE',
  'progress.form.effort': 'Effort',
  'progress.form.restSec': 'Rest (sec)',
  'progress.form.notes': 'Notes',
  'progress.placeholder.exercise': 'e.g. Bench Press, Deadlift...',
  'progress.delete.title': 'Delete this log?',
  'progress.delete.desc': 'This cannot be undone',
  'progress.toast.nameRequired': 'Exercise name is required',
  'progress.toast.nameTooLong': 'Exercise name too long (max 100 chars)',
  'progress.toast.weightPositive': 'Weight must be greater than 0 kg',
  'progress.toast.weightTooHigh': 'Weight seems unrealistic (max 2000 kg)',
  'progress.toast.repsMin': 'Reps must be at least 1',
  'progress.toast.repsTooHigh': 'Reps seem unrealistic (max 100)',
  'progress.toast.setsMin': 'Sets must be at least 1',
  'progress.toast.setsTooHigh': 'Sets seem unrealistic (max 50)',
  'progress.toast.maxWeightConflict': "Max weight can't be less than working weight",
  'progress.toast.maxWeightConflictDesc': 'Max weight is your heaviest single rep',
  'progress.toast.minWeightConflict': "Min weight can't be greater than working weight",
  'progress.toast.minWeightConflictDesc': 'Min weight is your lightest warm-up set',
  'progress.toast.minMaxConflict': "Min weight can't be greater than max weight",
  'progress.toast.rpeEffortConflict': 'RPE and effort conflict',
  'progress.toast.rpeEffortConflictDesc': 'RPE {rpe} = {level}, but effort = {effort}. Adjust one.',
  'progress.toast.failedSave': 'Failed to save — check your connection',
  'progress.toast.failedDelete': 'Failed to delete — check your connection',
  'progress.toast.newPR': '🎉 New Personal Record!',
  'progress.toast.prOnExercise': '{type} PR on {exercise}!',
  'progress.toast.progressLogged': 'Progress logged',
  'progress.toast.deleted': 'Deleted',
  'progress.toast.failedToSave': 'Failed to save',
  'progress.toast.failedToDelete': 'Failed to delete',

  'scanner.scanFood': 'Scan Food',
  'scanner.takePhotoAnalysis': 'Take a photo of your meal for AI analysis',
  'scanner.photoFood': 'Photo Food',
  'scanner.openCamera': 'Open Camera',
  'scanner.positionFoodFrame': 'Position food in frame',
  'scanner.tapToCapture': 'Tap to capture',
  'scanner.analyzing': 'Analyzing...',
  'scanner.detectingFood': 'Detecting food...',
  'scanner.fewSeconds': 'This may take a few seconds',
  'scanner.foodDetected': 'Food Detected',
  'scanner.confidence': 'confidence',
  'scanner.servingSize': 'Serving size',
  'scanner.macrosAdjusted': 'Macros adjusted to',
  'scanner.detectedItems': 'Detected items:',
  'scanner.adjustItems': 'Adjust items',
  'scanner.amount': 'Amount',
  'scanner.itemMacrosRecalc': 'Macros recalculate based on item amounts',
  'scanner.resetItems': 'Reset',
  'scanner.lowConfidence': 'Low confidence detection',
  'scanner.lowConfidenceDesc': "This food couldn't be reliably identified. Please retake the photo with better lighting or a clearer angle.",
  'scanner.addToWhichMeal': 'Add to which meal?',
  'scanner.takeAnotherPhoto': 'Take Another Photo',
  'scanner.somethingWrong': 'Something went wrong',
  'scanner.scanWithCamera': 'Scan Food with Camera',
  'scanner.foodScanner': 'Food Scanner',
  'scanner.scanYourFood': 'Scan Your Food',
  'scanner.autoDetectInfo': "Take a photo of your food and we'll detect the nutritional information automatically",
  'scanner.cameraDenied': 'Camera access denied. Please allow camera permissions.',
  'scanner.cameraNotReady': 'Camera not ready. Please try again.',
  'scanner.imageProcessError': 'Failed to process image. Please try again.',
  'scanner.addFoodFailed': 'Failed to add food. Please try again.',
  'scanner.scanBarcode': 'Scan Barcode',
  'scanner.openingCamera': 'Opening camera...',
  'scanner.cameraUnavailable': 'Camera is not available on this device. Enter barcode manually.',
  'scanner.noCameraDetected': 'No camera detected. Check permissions or enter barcode manually.',
  'scanner.alignBarcode': 'Align barcode inside the frame',
  'scanner.cameraBlocked': 'Camera permission is blocked. Allow camera access in device settings.',
  'scanner.cannotOpenCamera': 'Unable to open camera. Enter barcode manually.',
  'scanner.lookingUpProduct': 'Looking up product...',
  'scanner.barcodeNotFound': 'Barcode not found in database',
  'scanner.lookupFailed': 'Could not look up barcode. Check connection and try again.',
  'scanner.enterBarcodeManually': 'Enter the barcode number manually',
  'scanner.lookingUpDots': 'Looking up...',
  'scanner.lookupBarcode': 'Look up Barcode',
  'scanner.tryTypingManually': 'Try typing the barcode number manually',
  'scanner.enterManually': 'Enter Manually',
  'scanner.positionBarcode': 'Position the barcode within the frame',
  'scanner.manual': 'Manual',
  'scanner.supportedFormats': 'Supported: EAN-13, UPC-A, EAN-8',
  'scanner.cameraRequired': 'Camera Access Required',
  'scanner.cameraRequiredDesc': 'Please allow camera access in your device settings to scan barcodes.',
  'scanner.enterBarcodeManual': 'Enter Barcode Manually',
  'scanner.productNotFound': 'Product Not Found',
  'scanner.barcodeNotInDb': "This barcode isn't in our database yet. Please try scanning again.",
  'scanner.scanAgain': 'Scan Again',
  'scanner.scannerError': 'Scanner Error',
  'scanner.youreOffline': "You're Offline",
  'scanner.barcodeSavedLater': "Barcode saved for later lookup when you're back online.",
  'scanner.enterBarcode': 'Enter Barcode',
  'scanner.typeBarcodeFromPackage': 'Type the barcode number from the product package',
  'scanner.searchProduct': 'Search Product',
  'scanner.barcodeDigitsInfo': 'Barcode numbers are usually 8-14 digits long',
  'scanner.verified': 'Verified',
  'scanner.servingSizeGrams': 'Serving Size (grams)',
  'scanner.addToMeal': 'Add to Meal',
  'scanner.dataFromOpenFoodFacts': 'Data from Open Food Facts',
  'scanner.addQuantityToMeal': 'Add',
  'scanner.addToMealLabel': 'Add to',
  'scanner.alignBarcodeFrame': 'Align barcode in frame',
  'scanner.enterNumberManual': 'Enter number manually',
  'scanner.supps': 'Supps',
  'scanner.addingToMeal': 'Adding...',
  'scanner.timedOut': 'Server timed out. The image may be too complex — try a clearer photo.',
  'scanner.serverError': 'Server error. Please try again in a moment.',
  'scanner.unexpectedResponse': 'Unexpected response. Please try again.',
  'scanner.noFoodDetected': 'No Food Detected',
  'scanner.noFoodDetectedDesc': "This image doesn't appear to contain food. Please take a photo of your meal or a food item.",

  // ── Weekly Planner ──────────────────────────────────────────
  'planner.macro.protein': 'Protein',
  'planner.macro.carbs': 'Carbs',
  'planner.macro.fat': 'Fat',
  'planner.macro.cal': 'Cal',
  'planner.whyThisPlan': 'Why This Plan?',
  'planner.why.training': 'Training',
  'planner.why.daysPerWeek': '{days} days/week',
  'planner.why.balancedSplit': 'Balanced split',
  'planner.why.nutrition': 'Nutrition',
  'planner.why.calPerDay': '{cal} cal/day',
  'planner.why.protein': 'protein',
  'planner.why.intensity': 'Intensity',
  'planner.why.moderate': 'Moderate',
  'planner.why.steadyProgress': 'Steady progress',
  'planner.why.recovery': 'Recovery',
  'planner.why.restDays': '{days} rest days',
  'planner.why.essentialForGrowth': 'Essential for growth',
  'planner.why.keyFocusAreas': 'Key Focus Areas',
  'planner.week': 'Week',
  'planner.buildingPlan': 'Building your plan...',
  'planner.tabs.workout': 'Workout',
  'planner.tabs.nutrition': 'Nutrition',
  'planner.tabs.recovery': 'Recovery',
  'planner.error.aiUnavailable': 'AI Unavailable',
  'planner.error.aiUnavailableDesc': 'Iron Coach AI is currently unavailable. Try again later.',
  'planner.error.tryAgain': 'Try Again',
  'planner.error.somethingWrong': 'Something went wrong',
  'planner.error.tryAgainLater': 'Please try again later',
  'planner.error.loadingPlan': 'Loading Plan...',
  'planner.error.loadingPlanDesc': 'Please wait while we generate your plan.',
  'planner.badge.aiGenerated': 'AI-Generated Plan',
  'planner.badge.auto': '(auto)',
  'planner.badge.cached': 'Cached Plan',
  'planner.workout': 'Workout',
  'planner.rest': 'Rest',
  'planner.generating': 'Generating...',
  'planner.weeklyLimit': 'Weekly Limit',
  'planner.newPlan': 'New Plan ({n}/2)',
  'planner.workoutTab.min': 'min',
  'planner.workoutTab.cal': 'cal',
  'planner.workoutTab.warmUp': 'Warm-up:',
  'planner.workoutTab.restDay': 'Rest Day',
  'planner.workoutTab.restDayDesc': 'Recovery is when growth happens',
  'planner.nutritionTab.your7DayAvg': 'Your 7-Day Average',
  'planner.nutritionTab.planTarget': 'Plan Target',
  'planner.nutritionTab.water': '{liters}L water ({glasses} glasses)',
  'planner.nutritionTab.more': '+{count} more',
  'planner.recoveryTab.sleepTarget': 'Sleep Target',
  'planner.recoveryTab.supplements': 'Supplements',
  'planner.recoveryTab.noSupplements': 'No supplements planned',
  'planner.recoveryTab.thisWeeksFocus': "This Week's Focus",
  'planner.toast.aiBusy': '⚡ AI is busy right now — try again in a minute!',
  'planner.toast.aiBusyTemplate': '⚡ AI is busy — showing a template plan for now',
  'planner.toast.somethingWrong': '⚠️ Something went wrong. Try again!',
  'planner.error.weeklyLimitReached': "You've used all 2 plan generations this week.",
  'planner.workoutTab.setsReps': '{sets} × {reps}',
  'planner.workoutTab.atWeight': '@ {weight}kg',
  'planner.nutritionTab.macroAbbr.protein': 'P',
  'planner.nutritionTab.macroAbbr.carbs': 'C',
  'planner.nutritionTab.macroAbbr.fat': 'F',
  'planner.nutritionTab.macroAbbr.cal': 'cal',
  'planner.dayNames.mon': 'Mon',
  'planner.dayNames.tue': 'Tue',
  'planner.dayNames.wed': 'Wed',
  'planner.dayNames.thu': 'Thu',
  'planner.dayNames.fri': 'Fri',
  'planner.dayNames.sat': 'Sat',
  'planner.dayNames.sun': 'Sun',
  'planner.weekRange': '{start} – {end}',

  // ── Splash Screen ──────────────────────────────────────────
  'splash.greeting.morning': 'Good morning',
  'splash.greeting.afternoon': 'Good afternoon',
  'splash.greeting.evening': 'Good evening',
  'splash.greeting.night': 'Good night',
  'splash.subtext.morning': 'Ready to crush your goals?',
  'splash.subtext.afternoon': 'Keep the momentum going',
  'splash.subtext.evening': 'Time to reflect and recover',
  'splash.subtext.night': 'Rest well, champion',
  'splash.preparing': 'Preparing your experience...',
  'splash.fetchingProfile': 'Fetching profile',
  'splash.loadingNutrition': 'Loading nutrition',
  'splash.syncingData': 'Syncing data',
  'splash.allSet': 'All set! Tap to continue',
  'splash.ariaLabel': 'Loading Progress Companion',

  // ── Auth ──────────────────────────────────────────────────
  'auth.appTitle': 'Progress Companion',
  'auth.appSubtitle': 'Your AI fitness companion',
  'auth.privacyNote': 'Your data stays private',
  'auth.signInEmail': 'Sign in with Email',
  'auth.createAccount': 'Create account',
  'auth.back': 'Back',
  'auth.signIn.heading': 'Sign in',
  'auth.signIn.subheading': 'Enter your credentials to continue',
  'auth.signIn.signingIn': 'Signing in...',
  'auth.signIn.button': 'Sign In',
  'auth.signUp.heading': 'Create account',
  'auth.signUp.subheading': 'Enter your details to get started',
  'auth.signUp.creatingAccount': 'Creating account...',
  'auth.signUp.button': 'Create account',
  'auth.email': 'Email',
  'auth.emailPlaceholder': 'name@domain.com',
  'auth.password': 'Password',
  'auth.passwordPlaceholder': 'Enter your password',
  'auth.fullName': 'Full name',
  'auth.fullNamePlaceholder': 'Your name',
  'auth.confirmPassword': 'Confirm password',
  'auth.confirmPasswordPlaceholder': 'Confirm your password',
  'auth.createPasswordPlaceholder': 'Create a secure password',
  'auth.passwordHint': '8+ chars, 1 number, 1 uppercase',
  'auth.passwordsMatch': 'Passwords match',
  'auth.passwordsNoMatch': 'Passwords do not match',
  'auth.passwordStrength.weak': 'Weak',
  'auth.passwordStrength.fair': 'Fair',
  'auth.passwordStrength.good': 'Good',
  'auth.passwordStrength.strong': 'Strong',
  'auth.checkEmail': 'Check your email',
  'auth.backToSignIn': 'Back to sign in',
  'auth.didNotReceive': 'Did not receive the email? Check your spam folder.',
  'auth.confirmEmail': 'Please check your email to verify your account.',
  'auth.error.default': 'Could not complete sign-in. Please try again.',
  'auth.error.invalidCredentials': 'Invalid email or password. Please try again.',
  'auth.error.tooManyAttempts': 'Too many attempts. Try again in a moment.',
  'auth.error.emailNotConfirmed': 'Email not confirmed yet. Check your inbox and open the confirmation link.',
  'auth.error.emailExists': 'This email is already registered. Try signing in.',
  'auth.error.passwordTooShort': 'Password must be at least 6 characters.',
  'auth.error.passwordWeak': 'Password is too weak. Use a stronger password.',
  'auth.error.invalidEmail': 'Please enter a valid email address.',
  'auth.error.networkError': 'Connection issue. Check your internet and try again.',
  'auth.error.signInFailed': 'Sign in failed',
  'auth.error.signUpFailed': 'Account creation failed',
  'auth.error.passwordResetFailed': 'Password reset failed',
  'auth.error.passwordUpdateFailed': 'Password update failed',
  'auth.error.accountDeleted': 'Account has been deleted',
  'auth.error.sessionExpired': 'Session has expired',
  'auth.error.tooManyAttemptsIn': 'Too many attempts. Try again in ',
  'auth.error.lockoutMessage': 'Too many attempts. Try again in 30s.',
  'auth.validation.emailRequired': 'Email is required',
  'auth.validation.invalidEmail': 'Please enter a valid email address',
  'auth.validation.passwordRequired': 'Password is required',
  'auth.validation.passwordMinLength': 'Password must be at least 8 characters',
  'auth.validation.passwordsNoMatch': 'Passwords do not match',
  'auth.validation.nameRequired': 'Name is required',
  'auth.signOut.signingOut': 'Signing out...',
  'auth.signOut.goodbye': 'Goodbye',
  'auth.signOut.seeYouSoon': 'See you soon!',
  'auth.signOut.clearingSession': 'Clearing your session...',
  'auth.signOut.signedOut': 'You have been signed out successfully',
  'auth.signOut.redirecting': 'Redirecting to sign in...',
  'auth.signOut.failed': 'Sign out failed',
  'auth.errorBoundary.title': 'Something went wrong',
  'auth.errorBoundary.multipleErrors': 'Multiple errors detected. Please try again in a minute or clear your browser data.',
  'auth.errorBoundary.unexpectedError': 'An unexpected error occurred. Clearing session data and returning to the login screen.',
  'auth.errorBoundary.returnToSignIn': 'Return to sign in',
  'auth.callback.verifying': 'Verifying your email...',
  'auth.callback.verified': 'Email verified!',
  'auth.callback.redirecting': 'Redirecting you to the app...',
  'auth.callback.failed': 'Verification failed',
  'auth.callback.failedDefault': 'Something went wrong. Please try again.',
  'auth.callback.backToSignIn': 'Back to sign in',
  'auth.callback.loading': 'Loading...',

  // ── Community ──────────────────────────────────────────────
  'community.title': 'Communities',
  'community.create': 'Create Community',
  'community.join': 'Join Community',
  'community.joinCode': 'Enter invite code',
  'community.joinCodePlaceholder': '8-character code',
  'community.joinSuccess': 'Joined community!',
  'community.joinError': 'Invalid or expired code',
  'community.name': 'Community Name',
  'community.description': 'Description',
  'community.maxMembers': 'Max Members',
  'community.createSuccess': 'Community created!',
  'community.chat': 'Chat',
  'community.members': 'Members',
  'community.leaderboard': 'Leaderboard',
  'community.settings': 'Settings',
  'community.sendMessage': 'Send a message...',
  'community.noMessages': 'No messages yet. Start the conversation!',
  'community.noCommunities': 'No communities yet',
  'community.noCommunitiesDesc': 'Create or join a community to compete with friends',
  'community.role.owner': 'Owner',
  'community.role.admin': 'Admin',
  'community.role.member': 'Member',
  'community.leave': 'Leave Community',
  'community.leaveConfirm': 'Are you sure you want to leave?',
  'community.delete': 'Delete Community',
  'community.deleteConfirm': 'Type the community name to confirm',
  'community.inviteCode': 'Invite Code',
  'community.inviteCodeCopied': 'Invite code copied!',
  'community.createInvite': 'Create Invite Code',
  'community.revokeInvite': 'Revoke',
  'community.privacy': 'Privacy Settings',
  'community.shareCalories': 'Share Calories',
  'community.shareWeight': 'Share Weight',
  'community.sharePRs': 'Share PRs',
  'community.shareWorkouts': 'Share Workouts',
  'community.shareStreak': 'Share Streak',
  'community.weekly': 'Weekly',
  'community.monthly': 'Monthly',
  'community.rank': 'Rank',
  'community.score': 'Score',
  'community.workoutScore': 'Workout',
  'community.nutritionScore': 'Nutrition',
  'community.progressScore': 'Consistency',
  'community.engagementScore': 'Engagement',
  'community.memberStats': 'Member Stats',
  'community.promoteToAdmin': 'Promote to Admin',
  'community.demoteToMember': 'Demote to Member',
  'community.kickMember': 'Remove Member',
  'community.copyInviteCode': 'Copy Invite Code',
  'community.editMessage': 'Edit',
  'community.deleteMessage': 'Delete',
  'community.reply': 'Reply',
  'community.remark.nutrition': 'Nutrition Tip',
  'community.remark.workout': 'Workout Tip',
  'community.remark.encouragement': 'Encouragement',
  'community.remark.general': 'General',
  'community.addRemark': 'Add Remark',
  'community.communityFull': 'Community is full',
  'community.empty_title': 'No Communities Yet',
  'community.empty_desc': 'Create or join a community to get started.',
  'community.no_messages_title': 'No Messages',
  'community.no_messages_desc': 'Be the first to send a message!',
  'community.message_placeholder': 'Type a message…',
  'community.no_leaderboard_title': 'No Leaderboard',
  'community.no_leaderboard_desc': 'Rankings will appear once members start tracking.',
  'community.create_title': 'Create Community',
  'community.create_desc': 'Start a new community for your group.',
  'community.join_title': 'Join Community',
  'community.join_desc': 'Enter an invite code to join.',

  // ── Community: extra EN ────────────────────────────────────
  'community.private': 'Private',
  'community.open': 'Open',
  'community.board': 'Board',
  'community.createButton': 'Create',
  'community.leaveButton': 'Leave',
  'community.deleteButton': 'Delete Community',
  'community.cancel': 'Cancel',
  'community.you': 'You',
  'community.pts': 'pts',
  'community.fallbackName': 'Community',
  'community.membersCount': '{n} members',
  'community.noMembers': 'No Members',
  'community.noMembersDesc': 'Something went wrong — this community has no members',
  'community.noGlobalRankings': 'No global rankings yet',
  'community.globalRankings.title': 'Global Rankings',
  'community.globalRankings.myCommunities': 'My Communities',
  'community.time.justNow': 'just now',
  'community.time.minutesAgo': '{n}m ago',
  'community.time.hoursAgo': '{n}h ago',
  'community.time.daysAgo': '{n}d ago',
  'community.time.todayAt': 'Today at {time}',
  'community.time.yesterdayAt': 'Yesterday at {time}',
  'community.time.at': ' at ',
  'community.time.todayComma': 'Today, {time}',
  'community.time.yesterdayComma': 'Yesterday, {time}',
  'community.leaderboard.communityRanks': 'Community Ranks',
  'community.leaderboard.ranksDesc': 'Score is the average of Workout, Nutrition, Progress & Engagement.',
  'community.leaderboard.ranksFooter': '11 ranks · Top rank requires ~1 year of consistency',
  'community.leaderboard.communityScore': 'Community Score',
  'community.leaderboard.you': 'You',
  'community.leaderboard.pts': 'pts',
  'community.leaderboard.activitySignals': 'Activity Signals',
  'community.rankTier.transcend': 'Transcend',
  'community.rankTier.legend': 'Legend',
  'community.rankTier.master': 'Master',
  'community.rankTier.diamond': 'Diamond',
  'community.rankTier.platinum': 'Platinum',
  'community.rankTier.gold': 'Gold',
  'community.rankTier.silver': 'Silver',
  'community.rankTier.bronze': 'Bronze',
  'community.rankTier.steel': 'Steel',
  'community.rankTier.iron': 'Iron',
  'community.rankTier.starter': 'Starter',
  'community.settings.communityInfo': 'Community Info',
  'community.settings.avatar': 'Avatar',
  'community.settings.uploading': 'Uploading...',
  'community.settings.apply': 'Apply',
  'community.settings.change': 'Change',
  'community.settings.avatarFormats': 'PNG, JPG, WebP or GIF',
  'community.settings.saving': 'Saving...',
  'community.settings.saveChanges': 'Save Changes',
  'community.settings.inviteCodes': 'Invite Codes',
  'community.settings.newCode': 'New Code',
  'community.settings.noInviteCodes': 'No invite codes yet',
  'community.settings.uses': 'uses',
  'community.settings.expires': 'Exp:',
  'community.settings.inactive': 'Inactive',
  'community.settings.memberManagement': 'Member Management',
  'community.settings.demote': 'Demote',
  'community.settings.transfer': 'Transfer',
  'community.settings.kick': 'Kick',
  'community.settings.privacyControls': 'Privacy Controls',
  'community.settings.privacyDesc': 'Choose what stats you share with this community',
  'community.settings.caloriesMacros': 'Calories & Macros',
  'community.settings.caloriesMacrosDesc': 'Share your calorie intake and macros',
  'community.settings.workouts': 'Workouts',
  'community.settings.workoutsDesc': 'Share your workout details',
  'community.settings.weight': 'Weight',
  'community.settings.weightDesc': 'Share your weight and body metrics',
  'community.settings.personalRecords': 'Personal Records',
  'community.settings.prsDesc': 'Share your PRs',
  'community.settings.streak': 'Streak',
  'community.settings.streakDesc': 'Share your workout streak',
  'community.settings.goals': 'Goals',
  'community.settings.goalsDesc': 'Share your goal progress',
  'community.settings.level': 'Level',
  'community.settings.levelDesc': 'Share your fitness level',
  'community.settings.bodyMetrics': 'Body Metrics',
  'community.settings.bodyMetricsDesc': 'Share your body measurements',
  'community.settings.myPhotos': 'My Photos',
  'community.settings.myPhotosDesc': 'Share up to 2 photos visible to other community members',
  'community.settings.addPhoto': 'Add Photo',
  'community.settings.dangerZone': 'Danger Zone',
  'community.settings.deleteCommunity': 'Delete Community',
  'community.settings.deleteWarning': 'This action cannot be undone. All messages, members, and data will be permanently deleted.',
  'community.settings.exp': 'Exp',
  'community.settings.personalRecordsDesc': 'Share your PRs',
  'community.create.namePlaceholder': 'e.g., Morning Warriors',
  'community.create.nameTaken': 'This name is already taken',
  'community.create.nameAvailable': 'This name is available',
  'community.create.descriptionPlaceholder': 'What\'s your community about?',
  'community.create.avatarLabel': 'Community Avatar',
  'community.create.creating': 'Creating…',
  'community.join.codeHint': 'Enter the 8-character code shared by a community admin',
  'community.leaveConfirmDesc': 'Are you sure you want to leave "{name}"? You\'ll need a new invite code to rejoin.',
  'community.deleteWarning': 'This action cannot be undone. All messages, members, and data will be permanently deleted.',
  'community.deleteConfirmPrompt': 'Type "{name}" to confirm:',
  'community.deleteConfirmPlaceholder': 'Type community name to confirm',
  'community.transferOwnership': 'Transfer Ownership',
  'community.transferDesc': 'This will transfer ownership of "{name}" to {target}. You will be demoted to member. This action cannot be undone.',
  'community.transferConfirmPrompt': 'Type {name} to confirm',
  'community.transferButton': 'Transfer Ownership',
  'community.error.nameMinLength': 'Name must be at least 3 characters',
  'community.error.nameMaxLength': 'Name must be at most 50 characters',
  'community.error.descMaxLength': 'Description must be at most 500 characters',
  'community.error.nameExists': 'A community with this name already exists',
  'community.error.createFailed': 'Failed to create community',
  'community.error.inviteCodeLength': 'Invite code must be 8 characters',
  'community.error.joinFailed': 'Failed to join community',
  'community.error.invalidCode': 'Invalid invite code',
  'community.error.codeExpired': 'This invite code has expired',
  'community.error.communityFull': 'This community is full',
  'community.error.ownerCannotLeave': 'Owner cannot leave the community. Transfer ownership or delete it instead.',
  'community.error.promoteFailed': 'Failed to promote',
  'community.error.demoteFailed': 'Failed to demote',
  'community.error.removeFailed': 'Failed to remove member',
  'community.error.transferFailed': 'Failed to transfer ownership',
  'community.error.settingsFailed': 'Failed to save settings',
  'community.error.avatarUploadFailed': 'Failed to upload avatar',
  'community.error.uploadFailed': 'Upload failed',
  'community.error.photoRemoveFailed': 'Failed to remove photo',
  'community.toast.codeCopied': 'Invite code copied to clipboard',
  'community.toast.codeCreated': 'New invite code created',
  'community.toast.codeRevoked': 'Invite code revoked',
  'community.toast.promoted': 'Member promoted to admin',
  'community.toast.demoted': 'Admin demoted to member',
  'community.toast.memberRemoved': 'Member removed from community',
  'community.toast.left': 'You left the community',
  'community.toast.deleted': 'Community deleted',
  'community.toast.ownershipTransferred': 'Ownership transferred',
  'community.toast.settingsSaved': 'Settings saved',
  'community.toast.avatarUpdated': 'Avatar updated',
  'community.toast.photoUploaded': 'Photo uploaded',
  'community.toast.uploadFailed': 'Upload failed',
  'community.toast.photoRemoved': 'Photo removed',
  'community.memberStats.joined': 'Joined',
  'community.memberStats.noStats': 'No stats available yet',
  'community.memberStats.todayNutrition': 'Today\'s Nutrition',
  'community.memberStats.caloriesConsumed': 'calories consumed',
  'community.memberStats.protein': 'Protein',
  'community.memberStats.carbs': 'Carbs',
  'community.memberStats.fat': 'Fat',
  'community.memberStats.todayWorkouts': 'Today\'s Workouts',
  'community.memberStats.noWorkoutsToday': 'No workouts yet today',
  'community.memberStats.workoutsCompleted': 'workouts completed',
  'community.memberStats.bodyWeight': 'Body & Weight',
  'community.memberStats.notSet': 'Not set',
  'community.memberStats.currentWeight': 'Current weight',
  'community.memberStats.targetWeight': 'Target weight',
  'community.memberStats.height': 'Height',
  'community.memberStats.fitnessGoal': 'Fitness goal',
  'community.memberStats.activityLevel': 'Activity level',
  'community.memberStats.fitnessLevel': 'Fitness level',
  'community.memberStats.consistency': 'Consistency',
  'community.memberStats.weeklyConsistency': 'Weekly consistency',
  'community.memberStats.days': 'days',
  'community.memberStats.streak': 'Streak',
  'community.memberStats.strengthProgress': 'Strength Progress',
  'community.memberStats.rank': 'Rank',
  'community.memberStats.volumeKg': 'Volume (kg)',
  'community.memberStats.sets': 'Sets',
  'community.memberStats.exercises': 'Exercises',
  'community.memberStats.personalRecords': 'Personal Records',
  'community.memberStats.recentExercises': 'Recent Exercises',
  'community.memberStats.last7Days': 'Last 7 days',
  'community.memberStats.photos': 'Photos',
  'community.memberStats.noPhotos': 'No photos yet',
  'community.memberStats.noPhotosDesc': 'Photos can be uploaded from settings',
  'community.lightbox.close': 'Close',
  'community.lightbox.previous': 'Previous',
  'community.lightbox.next': 'Next',
  'community.unknownUser': 'Unknown',
  'community.alt.newAvatar': 'New avatar',
  'community.alt.communityPhoto': 'Community photo',
  'community.alt.avatarPreview': 'Avatar preview',
  'community.alt.photo': 'Photo',
  'community.aria.rankInfo': 'Rank info',
  'community.placeholder.inviteCode': 'XXXXXXXX',
  'community.units.days': 'days',
  'community.units.best': 'Best',
  'community.units.sets': 'sets',
  'community.units.reps': 'reps',
};

// ════════════════════════════════════════════════════════════════
// French
// ════════════════════════════════════════════════════════════════
const fr: Record<TranslationKey, string> = {
  'nav.home': 'Accueil',
  'nav.workouts': 'Entraînements',
  'nav.foods': 'Aliments',
  'nav.profile': 'Profil',
  'nav.settings': 'Paramètres',
  'nav.coach': 'Iron Coach',
  'nav.intelligence': 'Intelligence',
  'nav.community': 'Communauté',

  'common.save': 'Enregistrer',
  'common.cancel': 'Annuler',
  'common.loading': 'Chargement…',
  'common.error': 'Une erreur est survenue',
  'common.success': 'Succès',
  'common.back': 'Retour',
  'common.confirm': 'Confirmer',
  'common.delete': 'Supprimer',
  'common.edit': 'Modifier',
  'common.add': 'Ajouter',
  'common.done': 'Terminé',
  'common.search': 'Rechercher',
  'common.filter': 'Filtrer',
  'common.today': "Aujourd'hui",
  'common.yesterday': 'Hier',
  'common.week': 'Cette semaine',
  'common.month': 'Ce mois',
  'common.year': 'Cette année',
  'common.noData': 'Aucune donnée',
  'common.retry': 'Réessayer',

  'settings.title': 'Paramètres',
  'settings.subtitle': 'Gérez vos préférences et votre compte.',
  'settings.tab.appearance': 'Apparence',
  'settings.tab.account': 'Compte',
  'settings.tab.privacy': 'Confidentialité',
  'settings.tab.notifications': 'Notifications',
  'settings.language.title': 'Langue',
  'settings.language.description': "Choisissez votre langue préférée. L'interface se met à jour immédiatement.",
  'settings.language.en': 'English',
  'settings.language.fr': 'Français',
  'settings.language.saved': 'Langue mise à jour',
  'settings.units.title': 'Unités',
  'settings.units.metric': 'Métrique (kg, km)',
  'settings.units.imperial': 'Impérial (lbs, miles)',
  'settings.theme.title': 'Thème',
  'settings.notifications.title': 'Notifications',
  'settings.notifications.push': 'Notifications push',
  'settings.notifications.email': 'Digest e-mail',
  'settings.account.title': 'Compte',
  'settings.account.signOut': 'Se déconnecter',
  'settings.account.deleteAccount': 'Supprimer le compte',
  'settings.account.biometric': 'Authentification biométrique',
  'settings.privacy.title': 'Confidentialité',
  'settings.privacy.ironCoach': 'Accès aux données Iron Coach',
  'settings.privacy.dataRetention': 'Conservation des données',
  'settings.security.title': 'Sécurité',
  'settings.security.description': 'Gérez comment vous vous connectez et sécurisez votre compte.',
  'settings.security.biometric': 'Authentification biométrique',
  'settings.security.biometricDesc': 'Utilisez Face ID ou Touch ID pour déverrouiller.',
  'settings.security.biometricEnabled': 'Authentification biométrique activée',
  'settings.security.biometricDisabled': 'Authentification biométrique désactivée',
  'settings.security.biometricFailed': 'Échec de l\'activation de l\'authentification biométrique',
  'settings.security.biometricNotSupported': 'L\'authentification biométrique n\'est pas disponible sur cet appareil.',
  'settings.security.twoFactor': 'Authentification à deux facteurs',
  'settings.security.twoFactorDesc': 'Ajoutez une couche de sécurité supplémentaire.',
  'settings.security.twoFactorComingSoon': 'L\'authentification à deux facteurs arrive bientôt !',
  'settings.security.enable': 'Activer',
  'settings.account.dangerZone': 'Compte',
  'settings.account.dangerDesc': 'Déconnectez-vous ou supprimez votre compte.',
  'settings.account.deleteDialogTitle': 'Supprimer le compte définitivement ?',
  'settings.account.deleteDialogDesc': 'Cette action est irréversible. Cela supprimera définitivement :',
  'settings.account.deleteItem1': 'Toutes vos données d\'entraînement et de nutrition',
  'settings.account.deleteItem2': 'Toutes vos photos de progression et métriques corporelles',
  'settings.account.deleteItem3': 'Votre compte et tous les paramètres',
  'settings.account.enterPassword': 'Entrez votre mot de passe',
  'settings.account.passwordPlaceholder': 'Votre mot de passe actuel',
  'settings.account.typeToConfirm': 'Tapez pour confirmer',
  'settings.account.typeExactly': 'Tapez exactement : DELETE MY ACCOUNT',
  'settings.account.confirmDelete': 'Supprimer définitivement',
  'settings.account.deleteConfirmError': 'Veuillez taper exactement "DELETE MY ACCOUNT" pour confirmer',
  'settings.account.deleteSuccess': 'Compte supprimé avec succès',
  'settings.privacy.ironCoachData': 'Données Iron Coach',
  'settings.privacy.ironCoachDesc': 'Contrôlez comment vos données informent les insights IA.',
  'settings.privacy.allowAnalysis': 'Autoriser l\'analyse des données personnelles',
  'settings.privacy.allowAnalysisDesc': 'Laissez Iron Coach utiliser vos journaux pour de meilleurs conseils.',
  'settings.dataManagement.title': 'Gestion des données',
  'settings.dataManagement.export': 'Exporter vos données',
  'settings.dataManagement.exportDesc': 'Téléchargez une copie de toute votre activité.',
  'settings.dataManagement.requestExport': 'Demander l\'export',
  'settings.notifications.masterSwitch': 'Activer les notifications',
  'settings.notifications.masterSwitchDesc': 'Interrupteur principal pour toutes les notifications.',
  'settings.notifications.sound': 'Son',
  'settings.notifications.soundDesc': 'Jouer un son pour les notifications.',
  'settings.reminders.title': 'Rappels',
  'settings.reminders.description': 'Restez sur la bonne voie avec des rappels intelligents.',
  'settings.reminders.workout': 'Rappels d\'entraînement',
  'settings.reminders.workoutDesc': 'Soyez rappelé de vous entraîner selon votre emploi du temps.',
  'settings.reminders.meal': 'Rappels de repas',
  'settings.reminders.mealDesc': 'Rappels pour enregistrer vos repas tout au long de la journée.',
  'settings.reminders.hydration': 'Rappels d\'hydratation',
  'settings.reminders.hydrationDesc': 'Restez hydraté avec des rappels d\'eau réguliers.',
  'settings.reminders.streakProtection': 'Protection de série',
  'settings.reminders.streakProtectionDesc': 'Soyez averti quand votre série est en danger.',
  'settings.reminders.experiment': 'Rappels d\'expérience',
  'settings.reminders.experimentDesc': 'Rappels quotidiens pour vos expériences en cours.',
  'settings.insights.title': 'Insights & Réalisations',
  'settings.insights.description': 'Célébrez vos progrès et obtenez des insights personnalisés.',
  'settings.insights.dailySummary': 'Résumé quotidien',
  'settings.insights.dailySummaryDesc': 'Briefing matinal de vos objectifs et progrès.',
  'settings.insights.premium': 'Insights Premium',
  'settings.insights.premiumDesc': 'Soyez informé des analyses avancées et conseils.',
  'settings.notifications.pushEnabled': 'Notifications push',
  'settings.notifications.pushEnabledDesc': 'Activer toutes les notifications push',
  'settings.notifications.enabled': 'Notifications activées',
  'settings.notifications.disabled': 'Notifications désactivées',
  'settings.notifications.saved': 'Paramètres enregistrés',
  'settings.notifications.emailDigest': 'Digest e-mail',
  'settings.notifications.emailDigestDesc': 'Recevoir des résumés périodiques par e-mail',
  'settings.notifications.emailNone': 'Aucun',
  'settings.notifications.emailDaily': 'Quotidien',
  'settings.notifications.emailWeekly': 'Hebdomadaire',
  'settings.insights.achievements': 'Réalisations',
  'settings.insights.achievementsDesc': 'Célébrez les nouveaux records personnels et les étapes.',
  'settings.insights.coachInsights': 'Insights Iron Coach',
  'settings.insights.coachInsightsDesc': 'Conseils et motivation personnalisés de votre coach.',
  'settings.insights.motivational': 'Messages de motivation',
  'settings.insights.motivationalDesc': 'Messages de motivation occasionnels pour vous garder motivé.',
  'settings.frequency.title': 'Fréquence',
  'settings.frequency.description': 'Contrôlez la fréquence de vos notifications.',
  'settings.frequency.maxDaily': 'Max notifications par jour',
  'settings.frequency.maxDailyDesc': 'Maximum de notifications par jour (3-10).',
  'settings.frequency.quietHours': 'Heures calmes',
  'settings.frequency.quietHoursDesc': 'Pas de notifications pendant ces heures.',
  'appearance.theme.title': 'Thème',
  'appearance.theme.description': 'Sélectionnez votre style visuel préféré.',
  'appearance.theme.keepThis': 'Garder ce thème?',
  'appearance.theme.revert': 'Annuler',
  'appearance.theme.session': 'Session',
  'appearance.theme.save': 'Enregistrer',
  'appearance.theme.theme': 'Thème',
  'appearance.theme.customThemes': 'Thèmes personnalisés',
  'appearance.theme.saveTheme': 'Enregistrer le thème',

  'theme.light.name': 'Clair',
  'theme.light.description': 'Clarté pure. Surfaces nettes et concentration calme.',
  'theme.dark.name': 'Sombre',
  'theme.dark.description': 'Reposant pour les yeux. Tons profonds et apaisants.',
  'theme.gymbro.name': 'Gymbro',
  'theme.gymbro.description': 'MODE BÊTE. Énergie alpha. Testostérone pure.',
  'theme.gymgirl.name': 'Gymsis',
  'theme.gymgirl.description': 'Élégance premium. Violet profond et bleu nuit.',

  'dialog.deleteAccount.title': 'Supprimer le compte?',
  'dialog.deleteAccount.description': 'Cela supprimera définitivement votre compte et TOUTES les données associées, y compris votre profil, repas, entraînements, photos de progression et objectifs. Cette action est irréversible.',
  'dialog.deleteAccount.confirm': 'Supprimer mon compte',
  'dialog.deleteAccount.cancel': 'Annuler',
  'dialog.deleteAccount.deleting': 'Suppression...',

  'toast.theme.saved': 'Thème enregistré',
  'toast.signOut.error': 'Échec de la déconnexion',
  'toast.deleteAccount.success': 'Compte supprimé avec succès',
  'toast.deleteAccount.error': 'Échec de la suppression du compte',

  'home.greeting.morning': 'Bonjour',
  'home.greeting.afternoon': 'Bon après-midi',
  'home.greeting.evening': 'Bonsoir',
  'home.calories.consumed': 'Consommées',
  'home.calories.remaining': 'Restantes',
  'home.calories.burned': 'Brûlées',
  'home.macros.protein': 'Protéines',
  'home.macros.carbs': 'Glucides',
  'home.macros.fat': 'Lipides',
  'home.workouts.thisWeek': 'Entraînements cette semaine',
  'home.workouts.noWorkouts': "Aucun entraînement pour l'instant",
  'home.streak.label': 'Série',
  'home.streak.days': 'jours',

  'foods.title': 'Aliments',
  'foods.search.placeholder': 'Rechercher des aliments…',
  'foods.add.title': 'Ajouter un aliment',
  'foods.log.breakfast': 'Petit-déjeuner',
  'foods.log.lunch': 'Déjeuner',
  'foods.log.dinner': 'Dîner',
  'foods.log.snack': 'Collation',
  'foods.barcode.scan': 'Scanner un code-barres',
  'foods.photo.analyze': 'Analyser une photo',
  'foods.noResults': 'Aucun aliment trouvé',
  'foods.calories': 'Calories',
  'foods.protein': 'Protéines',
  'foods.carbs': 'Glucides',
  'foods.fat': 'Lipides',
  'foods.fiber': 'Fibres',
  'foods.sugar': 'Sucres',
  'foods.sodium': 'Sodium',
  'foods.per100g': 'pour 100g',
  'foods.serving': 'Portion',
  'foods.supplements': 'Suppléments',
  'foods.hydration': 'Hydratation',
  'foods.dailyGoal': 'Objectif quotidien',
  'foods.weeklyHistory': 'Historique hebdomadaire',
  'foods.tapForHistory': 'Appuyez pour l\'historique',
  'foods.viewingHistory': 'Historique - Les nouvelles entrées seront enregistrées pour ce jour',
  'foods.noHistory': 'Aucune donnée historique disponible',
  'foods.now': 'MAINTENANT',
  'foods.selected': 'SÉLECTIONNÉ',
  'foods.kcal': 'kcal',
  'foods.noLogs': 'aucun journal',
  'foods.caloriesLeft': 'calories restantes',
  'foods.overTarget': 'dépassé',
  'foods.carbohydrates': 'Glucides',
  'foods.addFood': 'Ajouter un aliment',
  'foods.quickAdd': 'Ajout rapide',
  'foods.noFoodsLogged': 'Aucun aliment enregistré',
  'foods.tapToAdd': 'Appuyez pour ajouter',
  'foods.undoLast': 'Annuler le dernier',
  'foods.clearAll': 'Tout effacer',
  'foods.glass': 'Verre',
  'foods.bottle': 'Bouteille',
  'foods.large': 'Grand',
  'foods.goal': 'Objectif',
  'foods.insight.overTarget': 'Dépassement de',
  'foods.insight.proteinOnTrack': 'Objectif protéine atteint. Bien joué!',
  'foods.insight.addProtein': 'Ajoutez des protéines pour atteindre votre objectif.',
  'foods.insight.keepLogging': 'Continuez à enregistrer pour voir vos progrès.',
  'foods.tomorrow': 'Demain',
  'foods.remaining': 'Restant',
  'foods.viewThisDay': 'Voir ce jour',
  'foods.addTo': 'Ajouter à {meal}',
  'foods.searchFoods': 'Rechercher des aliments...',
  'foods.searchSupplements': 'Rechercher des suppléments...',
  'foods.scanFood': 'Scanner un aliment',
  'foods.searching': 'Recherche...',
  'foods.loadingMore': 'Chargement...',
  'foods.loadMore': 'Charger plus',
  'foods.noItemsFound': 'Aucun élément trouvé',
  'foods.tryDifferentSearch': 'Essayez un autre terme de recherche',
  'foods.generic': 'Générique',
  'foods.addingTo': 'Ajout à {meal}',
  'foods.amount': 'Quantité',
  'foods.typicalServing': 'Portion typique :',
  'foods.nutritionPreview': 'Aperçu nutritionnel',
  'foods.adding': 'Ajout...',
  'foods.addQuantity': 'Ajouter {quantity}{unit}',
  'foods.postWorkoutRecovery': 'Récupération post-entraînement',
  'foods.supportTraining': "Soutenir l'adaptation à l'entraînement",
  'foods.recoveryAdvice': "Envisagez d'ajouter ~{amount}g de protéines dans les 2 prochaines heures pour optimiser la récupération.",
  'foods.supplementUpdated': 'Supplément mis à jour',
  'foods.supplementLogged': 'Supplément enregistré',
  'foods.supplementRemoved': 'Supplément supprimé',
  'foods.cannotAddUnidentified': "Impossible d'ajouter un aliment non identifié",
  'foods.cannotAddUnidentifiedDesc': "L'IA n'a pas pu identifier cet aliment de manière fiable. Veuillez réessayer avec un meilleur éclairage.",
  'foods.unknownFood': 'Aliment inconnu',
  'foods.unknownSupplement': 'Supplément inconnu',
  'foods.perServing': 'par portion',
  'foods.item': 'élément',
  'foods.items': 'éléments',

  'workouts.title': 'Entraînements',
  'workouts.add': 'Ajouter un entraînement',
  'workouts.start': 'Démarrer',
  'workouts.startWorkout': 'Démarrer l\'entraînement',
  'workouts.chooseActivity': 'Choisir une activité',
  'workouts.greatWorkout': 'Super entraînement!',
  'workouts.activityCompleted': 'terminé',
  'workouts.movingTime': 'Temps en mouvement',
  'workouts.elevationGain': 'Dénivelé',
  'workouts.currentPace': 'Allure actuelle',
  'workouts.lastKm': 'Dernier km',
  'workouts.avgSpeed': 'Vitesse moyenne',
  'workouts.showLess': 'Moins',
  'workouts.moreMetrics': 'Plus de métriques',
  'workouts.resume': 'Reprendre',
  'workouts.pause': 'Pause',
  'workouts.share': 'Partager',
  'workouts.saving': 'Enregistrement...',
  'workouts.importGPX': 'Importer un itinéraire GPX',
  'workouts.locationDenied': 'Autorisation de localisation refusée. Veuillez activer l\'accès à la localisation dans les paramètres de votre navigateur pour suivre les entraînements.',
  'workouts.gpsError': 'Erreur GPS',
  'workouts.online': 'En ligne',
  'workouts.offline': 'Hors ligne',
  'workouts.syncing': 'Synchronisation',
  'workouts.history': 'Historique',
  'workouts.noWorkouts': 'Aucun entraînement enregistré',
  'workouts.duration': 'Durée',
  'workouts.distance': 'Distance',
  'workouts.calories': 'Calories',
  'workouts.pace': 'Allure',
  'workouts.heartRate': 'Fréquence cardiaque',
  'workouts.type.running': 'Course',
  'workouts.type.cycling': 'Cyclisme',
  'workouts.type.swimming': 'Natation',
  'workouts.type.strength': 'Musculation',
  'workouts.type.walking': 'Marche',
  'workouts.type.yoga': 'Yoga',
  'workouts.type.other': 'Autre',
  'workouts.type.hike': 'Randonnée',
  'workouts.type.ride': 'Vélo',
  'workouts.recent': 'Entraînements récents',
  'workouts.complete': 'Entraînement terminé!',
  'workouts.paused': 'En pause',
  'workouts.laps': 'Tours',
  'workouts.lap': 'Tour',
  'workouts.save': 'Enregistrer',
  'workouts.discard': 'Annuler',
  'workouts.exportGPX': 'Exporter GPX',
  'workouts.notes': 'Notes',
  'workouts.notesPlaceholder': 'Comment s\'est passé votre entraînement?',
  'workouts.howDidItFeel': 'Comment vous sentez-vous?',
  'workouts.photos': 'Photos',
  'workouts.addPhoto': 'Ajouter une photo',
  'workouts.noPhotos': 'Pas encore de photos',
  'workouts.hrMonitor': 'Moniteur cardiaque',
  'workouts.hrTapToPair': 'Appuyez pour coupler via Bluetooth',
  'workouts.hrConnecting': 'Connexion...',
  'workouts.hrDisconnect': 'Déconnecter',
  'workouts.avgPace': 'Allure moyenne',
  'workouts.selectActivity': 'Sélectionner une activité',
  'workouts.selectActivityFirst': 'Sélectionnez d\'abord une activité',
  'workouts.startFirst': 'Commencez votre premier entraînement!',
  'workouts.min': 'MIN',
  'workouts.max': 'MAX',
  'workouts.avg': 'MOY',
  'workouts.bpm': 'BPM',
  'workouts.km': 'km',
  'workouts.pr': 'RP',
  'workouts.hrZone.recovery': 'Récupération',
  'workouts.hrZone.endurance': 'Endurance',
  'workouts.hrZone.tempo': 'Tempo',
  'workouts.hrZone.threshold': 'Seuil',
  'workouts.hrZone.vo2max': 'VO2 Max',
  'workouts.activity.run': 'Course',
  'workouts.activity.cycle': 'Vélo',
  'workouts.activity.walk': 'Marche',
  'workouts.activity.hike': 'Randonnée',
  'workouts.activity.swim': 'Natation',
  'workouts.activity.other': 'Autre',

  'profile.title': 'Profil',
  'profile.edit': 'Modifier le profil',
  'profile.goal': 'Objectif',
  'profile.weight': 'Poids',
  'profile.height': 'Taille',
  'profile.age': 'Âge',
  'profile.sex': 'Sexe',
  'profile.activityLevel': 'Niveau d\'activité',
  'profile.goal.fat_loss': 'Perte de poids',
  'profile.goal.muscle_gain': 'Gain musculaire',
  'profile.goal.recomposition': 'Recomposition',
  'profile.goal.maintenance': 'Maintien',
  'profile.goal.performance': 'Performance',
  'profile.activity.sedentary': 'Sédentaire',
  'profile.activity.light': 'Activité légère',
  'profile.activity.moderate': 'Modéré',
  'profile.activity.active': 'Actif',
  'profile.activity.very_active': 'Très actif',

  'coach.title': 'Iron Coach',
  'coach.placeholder': 'Demander à Iron Coach...',
  'coach.send': 'Envoyer',
  'coach.thinking': 'Iron Coach réfléchit…',
  'coach.error': 'Impossible d\'obtenir une réponse. Réessayez.',
  'coach.welcome': 'Je suis Iron Coach. Pas d\'excuses. De quoi avez-vous besoin?',
  'coach.menu': 'Menu',
  'coach.clearChat': 'Effacer l\'historique',
  'coach.clearing': 'Effacement...',
  'coach.clearConfirm': 'Effacer tout l\'historique? Cette action est irréversible.',
  'coach.freshStart': 'Nouveau départ! 🔄 Je suis prêt à vous aider dans votre parcours fitness. Sur quoi voulez-vous travailler? 💪',
  'coach.offlineAI': 'IA hors ligne disponible',
  'coach.download': 'Télécharger',
  'coach.pause': 'Pause',
  'coach.resume': 'Reprendre',
  'coach.cancel': 'Annuler',
  'coach.stopGenerating': 'Arrêter',
  'coach.fitnessFriend': 'Votre ami fitness',
  'coach.remembersEverything': 'Je me souviens de tout',
  'coach.loadingHistory': 'Chargement de votre historique...',
  'coach.welcomeNew': 'Salut! 👋 Je suis **Iron Coach** — votre ami et coach personnel. Je suis là pour vous aider à atteindre vos objectifs, rester motivé et profiter du parcours. Je me souviens de tout sur vous, donc à chaque conversation, on reprend là où on s\'était arrêté. Comment puis-je vous aider aujourd\'hui? 💪',
  'coach.deleteHistory': 'Effacer l\'historique',
  'coach.updateWeeklyPlan': 'Mettre à jour le plan',
  'coach.deleteHistoryMsg': 'Cela supprimera définitivement tout votre historique de conversation avec Iron Coach. Votre plan hebdomadaire restera inchangé.',
  'coach.updatePlanMsg': 'Cela régénérera votre plan hebdomadaire basé sur vos dernières données fitness, objectifs et progrès. Votre plan actuel sera remplacé.',
  'coach.delete': 'Supprimer',
  'coach.updatePlan': 'Mettre à jour',
  'coach.wipedClean': "**TOUT EFFACÉ.** 💀\n\nNouveau départ, pas d'excuses. On règle quoi aujourd'hui ? Nutrition ? Training ? Composition corporelle ?\n\nArrête de perdre du temps et DIS-MOI ce que tu veux ! ⚡",
  'coach.mostlyWiped': "**Presque tout effacé.** 💀\n\nCertaines données peuvent rester. Rafraîchis l'app pour voir l'état actuel.\n\nSur quoi tu veux travailler ? ⚡",

  'offline.title': 'Vous êtes hors ligne',
  'offline.subtitle': 'Les données se synchroniseront à la reconnexion',
  'offline.syncing': 'Synchronisation',
  'offline.uploading': 'Envoi des données hors ligne...',
  'offline.pending': 'en attente',
  'offline.willSync': 'Les données se synchroniseront à la reconnexion',

  'skipToContent': 'Passer au contenu principal',

  'dashboard.bodyIntelligence': 'Intelligence corporelle',
  'dashboard.dailyActions': 'Actions quotidiennes',
  'dashboard.progressMirror': 'Miroir de progression',
  'dashboard.timeline': 'Chronologie du jour',
  'dashboard.nutrition': 'Nutrition',
  'dashboard.hydration': 'Hydratation',
  'dashboard.steps': 'Pas',
  'dashboard.workout': 'Entraînement',
  'dashboard.viewHistory': 'Voir l\'historique',

  'analytics.weight.trend': 'Tendance du poids',
  'analytics.calories.trend': 'Tendance calorique',
  'analytics.workouts.trend': 'Tendance des entraînements',
  'analytics.noData': 'Pas assez de données pour afficher les tendances',

  'onboarding.welcome': 'Bienvenue sur Progress Companion',
  'onboarding.goal.title': 'Quel est votre objectif principal?',
  'onboarding.units.title': 'Choisissez vos unités',
  'onboarding.complete': 'Commencer',
  'onboarding.appTitle': 'Progress Companion',
  'onboarding.purposeLine': 'Montrez ce qui a changé, pourquoi et la prochaine étape.',
  'onboarding.privacyLine': 'Confidentialité d\'abord. Vos données restent privées sauf si vous les partagez.',
  'onboarding.getStarted': 'Commencer',
  'onboarding.aboutYou.heading': 'Faisons connaissance',
  'onboarding.aboutYou.subheading': 'Cela aide à personnaliser votre expérience.',
  'onboarding.aboutYou.displayName': 'Nom d\'affichage',
  'onboarding.aboutYou.displayNamePlaceholder': 'Comment devons-nous vous appeler ?',
  'onboarding.aboutYou.optional': 'Facultatif',
  'onboarding.aboutYou.birthYear': 'Année de naissance',
  'onboarding.aboutYou.sexAtBirth': 'Sexe à la naissance',
  'onboarding.aboutYou.height': 'Taille (cm)',
  'onboarding.aboutYou.heightPlaceholder': 'ex. 175',
  'onboarding.aboutYou.heightHelper': 'Taille utilisée pour les estimations de composition corporelle.',
  'onboarding.aboutYou.continue': 'Continuer',
  'onboarding.aboutYou.skip': 'Passer pour l\'instant',
  'onboarding.validation.invalidBirthYear': 'Veuillez entrer une année de naissance valide',
  'onboarding.validation.tooYoung': 'Vous devez avoir au moins 13 ans',
  'onboarding.validation.heightTooShort': 'La taille semble trop petite. Vérifiez la valeur.',
  'onboarding.validation.heightTooTall': 'La taille semble trop grande. Vérifiez la valeur.',
  'onboarding.validation.weightTooLow': 'Le poids semble trop faible. Vérifiez la valeur.',
  'onboarding.validation.weightTooHigh': 'Le poids semble trop élevé. Vérifiez la valeur.',
  'onboarding.goal.heading': 'Quel est votre objectif principal ?',
  'onboarding.goal.subheading': 'Nous adapterons les recommandations selon votre objectif.',
  'onboarding.goal.fatLoss': 'Perte de graisse',
  'onboarding.goal.fatLossDesc': 'Réduire la graisse corporelle tout en préservant le muscle',
  'onboarding.goal.recomposition': 'Recomposition',
  'onboarding.goal.recompositionDesc': 'Prendre du muscle tout en perdant du gras',
  'onboarding.goal.muscleGain': 'Prise de muscle',
  'onboarding.goal.muscleGainDesc': 'Développer la masse et la force musculaire',
  'onboarding.goal.performance': 'Performance',
  'onboarding.goal.performanceDesc': 'Optimiser la performance athlétique',
  'onboarding.goal.maintenance': 'Maintien',
  'onboarding.goal.maintenanceDesc': 'Maintenir le physique actuel',
  'onboarding.goal.targetChange': 'Changement cible',
  'onboarding.goal.approach': 'Approche',
  'onboarding.goal.setGoal': 'Définir l\'objectif',
  'onboarding.goal.skip': 'Passer pour l\'instant',
  'onboarding.baseline.heading': 'Établissons votre référence',
  'onboarding.baseline.subheading': 'Ajoutez vos premières données pour commencer le suivi.',
  'onboarding.baseline.logWeight': 'Enregistrer le poids',
  'onboarding.baseline.kg': 'kg',
  'onboarding.baseline.weightHelper': 'Poids (kg). Utilisé pour les analyses de tendances.',
  'onboarding.baseline.logged': 'Enregistré',
  'onboarding.baseline.progressPhoto': 'Photo de progression',
  'onboarding.baseline.upload': 'Télécharger',
  'onboarding.baseline.uploadAriaLabel': 'Télécharger une photo de progression',
  'onboarding.baseline.photoHelper': 'Tenez-vous à 1,5m, vêtements légers. Pose de face.',
  'onboarding.baseline.uploaded': 'Téléchargée',
  'onboarding.baseline.weightRationale': 'Poids saisi par l\'utilisateur comme référence',
  'onboarding.baseline.weightRecorded': 'Poids de référence enregistré',
  'onboarding.baseline.addReminder': 'Ajoutez un poids ou une photo pour activer toutes les analyses.',
  'onboarding.baseline.continue': 'Continuer',
  'onboarding.baseline.skip': 'Passer pour l\'instant',
  'onboarding.food.heading': 'Préférences alimentaires',
  'onboarding.food.subheading': 'Cela aide pour les substituts culturels et suggestions alimentaires.',
  'onboarding.food.favoriteCuisines': 'Cuisines préférées',
  'onboarding.food.dietaryPreferences': 'Préférences alimentaires',
  'onboarding.food.allergies': 'Allergies et intolérances',
  'onboarding.food.commonStaples': 'Aliments de base courants',
  'onboarding.food.addLocalLater': 'Ajouter les favoris locaux plus tard',
  'onboarding.food.addLocalDesc': 'Nous suggérerons selon votre localisation',
  'onboarding.food.continue': 'Continuer',
  'onboarding.food.skip': 'Passer pour l\'instant',
  'onboarding.cuisine.mediterranean': 'Méditerranéenne',
  'onboarding.cuisine.asian': 'Asiatique',
  'onboarding.cuisine.american': 'Américaine',
  'onboarding.cuisine.mexican': 'Mexicaine',
  'onboarding.cuisine.indian': 'Indienne',
  'onboarding.cuisine.middleEastern': 'Moyen-Orientale',
  'onboarding.diet.vegetarian': 'Végétarien',
  'onboarding.diet.vegan': 'Végétalien',
  'onboarding.diet.keto': 'Kéto',
  'onboarding.diet.lowCarb': 'Faible en glucides',
  'onboarding.diet.highProtein': 'Riche en protéines',
  'onboarding.diet.paleo': 'Paléo',
  'onboarding.allergy.gluten': 'Gluten',
  'onboarding.allergy.dairy': 'Produits laitiers',
  'onboarding.allergy.nuts': 'Fruits à coque',
  'onboarding.allergy.soy': 'Soja',
  'onboarding.allergy.eggs': 'Œufs',
  'onboarding.allergy.shellfish': 'Fruits de mer',
  'onboarding.staple.rice': 'Riz',
  'onboarding.staple.pasta': 'Pâtes',
  'onboarding.staple.bread': 'Pain',
  'onboarding.staple.oats': 'Avoine',
  'onboarding.staple.potatoes': 'Pommes de terre',
  'onboarding.staple.chicken': 'Poulet',
  'onboarding.finalTouches.heading': 'Dernières touches',
  'onboarding.finalTouches.subheading': 'Configurez vos préférences d\'expérience.',
  'onboarding.finalTouches.mealCamera': 'Activer le scanner de repas',
  'onboarding.finalTouches.mealCameraDesc': 'Scannez les aliments pour les enregistrer instantanément',
  'onboarding.finalTouches.wearable': 'Connecter une montre',
  'onboarding.finalTouches.wearableDesc': 'Synchronisez l\'activité automatiquement',
  'onboarding.finalTouches.photoReminders': 'Activer les rappels photo hebdomadaires',
  'onboarding.finalTouches.photoRemindersDesc': 'Restez régulier avec les photos de progression',
  'onboarding.finalTouches.coachingTone': 'Ton du coaching',
  'onboarding.finalTouches.preview': 'Aperçu',
  'onboarding.finalTouches.toneChangeNote': 'Vous pouvez changer le ton à tout moment dans le Profil.',
  'onboarding.finalTouches.finish': 'Terminer et ouvrir l\'Accueil',
  'onboarding.tone.strict': 'Strict',
  'onboarding.tone.strictDesc': 'Approche directe, sans compromis',
  'onboarding.tone.strictPreview': 'Vous avez manqué les protéines de 15g. Corrigez demain.',
  'onboarding.tone.analytical': 'Analytique',
  'onboarding.tone.analyticalDesc': 'Analyses basées sur les données',
  'onboarding.tone.analyticalPreview': 'Vos protéines étaient 15g sous l\'objectif. Cela pourrait ralentir la synthèse musculaire de ~8%.',
  'onboarding.tone.supportive': 'Encourageant',
  'onboarding.tone.supportiveDesc': 'Encouragant et positif',
  'onboarding.tone.supportivePreview': 'Beau travail aujourd\'hui ! Demain, essayons d\'atteindre cet objectif de protéines ensemble.',
  'onboarding.tone.minimal': 'Minimal',
  'onboarding.tone.minimalDesc': 'Uniquement les mises à jour essentielles',
  'onboarding.tone.minimalPreview': 'Protéines : 135/150g',
  'onboarding.privacy.title': 'Confidentialité et contenu généré',
  'onboarding.privacy.description': 'Veuillez revoir et accepter notre politique de contenu pour continuer.',
  'onboarding.privacy.generatedImages': 'Les images générées sont illustratives et sur option.',
  'onboarding.privacy.labelGenerated': 'Nous étiquetons les éléments générés et les exclurons des exports par défaut.',
  'onboarding.privacy.changeLater': 'Vous pouvez modifier les paramètres de partage et d\'export plus tard.',
  'onboarding.privacy.agree': 'J\'accepte',
  'onboarding.privacy.notNow': 'Pas maintenant',
  'onboarding.allSet.heading': 'Vous êtes prêt !',
  'onboarding.allSet.subheading': 'Faites-en un maintenant pour commencer',
  'onboarding.allSet.uploadPhoto': 'Télécharger photo',
  'onboarding.allSet.logMeal': 'Enregistrer repas',
  'onboarding.allSet.skip': 'Passer pour l\'instant',
  'onboarding.allSet.skipNav': 'Passer',

  // Home page insights (French)
  'home.insight.peakState': 'Votre corps est au top aujourd\'hui',
  'home.insight.solidProgress': 'Bonne progression — gardez le rythme',
  'home.insight.startSmall': 'Chaque action compte. Commencez petit.',
  'home.insight.ready': 'Prêt quand vous l\'êtes.',
  'home.insight.streak': ' jours consécutifs — continuez !',
  'home.insight.incredibleStreak': 'Incroyable série de  jours !',
  'home.defaultGoalWarning': '⚠️ Objectif par défaut. Définissez votre objectif dans le Profil.',
  'home.trendingLeaner': 'Tendance plus mince',
  'home.buildingStrength': 'Développement musculaire',
  'home.stableProgress': 'Progression stable',
  'home.comingSoon': 'Bientôt disponible',
  'home.customTarget': 'Objectif personnalisé',
  'home.autoTarget': 'Objectif auto',
  'home.startLogging': 'Commencez à enregistrer vos repas',
  'home.excellentMomentum': 'Excellent élan. Votre corps répond bien à votre routine.',
  'home.steadyProgress': 'Progression régulière. Concentrez-vous sur le timing des protéines.',
  'home.smallWins': 'Commencez par de petites victoires. Même une courte marche vous fait avancer.',
  'home.noWorkoutToday': 'Pas d\'entraînement aujourd\'hui',
  'home.workoutCalories': 'Entraînement : {calories} cal brûlées',
  'home.goalDefault': 'Objectif : défaut (maintien)',
  'home.goalUserDefined': 'Objectif : personnalisé',
  'home.refreshError': 'Certaines données n\'ont pas pu être actualisées.',
  'home.refreshErrorConnection': 'Échec de l\'actualisation. Vérifiez votre connexion.',
  'home.refreshErrorPartial': 'Certaines données n\'ont pas pu être actualisées.',
  'home.refreshErrorUnexpected': 'Une erreur inattendue s\'est produite. Veuillez réessayer.',
  'home.over': 'DÉPASSÉ',
  'home.low': 'BAS',
  'home.kcalOverGoal': '{value} kcal de plus que l\'objectif',
  'home.kcalRemaining': '{value} kcal restantes',
  'home.dailyGoal': 'sur {value} kcal objectif quotidien',
  'home.protein': 'Protéines',
  'home.carbs': 'Glucides',
  'home.fat': 'Lipides',
  'home.todaysFuel': "Carburant du jour",
  'home.experiment.activeLabel': 'Expérience en cours',
  'home.experiment.dayOf': 'Jour {current} sur {total}',
  'home.experiment.daysLeft': '{n} jours restants',
  'home.experiment.progress': 'Progression',
  'home.experiment.complete': 'Terminer',
  'home.experiment.viewDetails': 'Voir les détails',
  'home.experiment.category.nutrition': 'Nutrition',
  'home.experiment.category.training': 'Entraînement',
  'home.experiment.category.habit': 'Habitude',
  'home.experiment.justStarted': 'Juste commencé — continuez !',
  'home.experiment.almostDone': 'Presque terminé — finissez fort !',
  'home.score.excellent': 'Excellent',
  'home.score.good': 'Bien',
  'home.score.gettingStarted': 'Début',
  'home.score.noData': 'Pas de données',
  'home.score.dayStreak': 'jours consécutifs',
  'home.popup.whatRingMeans': "Ce que signifie cet anneau",
  'home.popup.ringFillsDescription': "Votre anneau se remplit lorsque vous enregistrez des repas, des séances d'entraînement et de l'eau. Plus l'anneau est rempli, mieux vous soutenez votre corps aujourd'hui.",
  'home.popup.tapOutsideToClose': 'Appuyez en dehors pour fermer',
  'home.info.whatIsBodyIntelligence': "Qu'est-ce que l'Intelligence Corporelle ?",
  'home.info.holisticDescription': "Un score holistique (0-100) reflétant à quel point vous soutenez les besoins de votre corps. Combine nutrition, hydratation, activité et régularité.",
  'home.info.scoreFactors': 'Facteurs du score :',
  'home.info.nutritionCalorieProtein': 'Nutrition — calories & protéines',
  'home.info.hydrationWaterIntake': 'Hydratation — apport en eau',
  'home.info.activityWorkoutCalories': 'Activité — calories brûlées',
  'home.info.streakConsecutiveDays': 'Série — jours consécutifs',
  'home.info.weightsAdaptGoal': "Les poids s'adaptent en fonction de votre objectif principal.",
  'home.hydration.tooMuch': 'trop !',
  'home.hydration.drinkMore': 'bu plus !',
  'home.hydration.glasses': 'verres',
  'home.insight.aiInsight': 'Insight IA',
  'home.insight.confidenceHigh': 'Élevé',
  'home.insight.confidenceMed': 'Moyen',
  'home.insight.confidenceLow': 'Faible',
  'home.insight.aiModel': 'Modèle IA',
  'home.insight.ruleBased': 'Basé sur des règles',
  'home.insight.recorded': 'Enregistré le',
  'home.insight.dataSourcesUsed': 'Sources de données utilisées',
  'home.insight.howDerivedAi': "Dérivation : Généré à partir de vos données d'entraînement, de nutrition et corporelles via l'IA",
  'home.insight.howDerivedRule': "Dérivation : Basé sur vos habitudes d'activité et données d'entraînement",
  'home.insight.detailedInsights': 'Insights détaillés',
  'home.provenance.hydration': 'Hydratation',
  'home.provenance.workoutCalBurned': 'Entraînement',
  'home.provenance.proteinAvg': 'Protéines',
  'home.provenance.goalLabel': 'Objectif',
  'home.progressMirror.title': 'Miroir de progression',
  'home.progressMirror.evolution': 'Évolution sur 30 jours',
  'home.progressMirror.evolving': 'En évolution',
  'home.soon': 'Bientôt',
  'home.tapToLogMeals': 'Appuyez pour enregistrer vos repas',
  // Workouts Page
  'workouts.readyToTrack': 'Prêt à enregistrer votre entraînement ?',
  'workouts.autoPauseGps': 'Pause auto activée • GPS actif',
  'workouts.bleHeartRate': 'Fréquence cardiaque BLE',
  'workouts.connected': 'Connecté',
  'workouts.optional': 'Optionnel',
  'workouts.photoAttach': 'Joindre photo',
  'workouts.duringWorkout': 'Pendant l\'entraînement',
  'workouts.routeFollowing': 'Suivi d\'itinéraire',
  'workouts.liveMap': 'Carte en direct',
  'workouts.offlineReady': 'Mode hors ligne',
  'workouts.cachedMaps': 'Cartes en cache',
  'workouts.controlsLocked': 'Commandes verrouillées',
  'workouts.tapToLock': 'Appuyer pour verrouiller',
  'workouts.connecting': 'Connexion...',
  'workouts.tapToPair': 'Appuyer pour associer via Bluetooth',
  'workouts.run': 'Course',
  'workouts.ride': 'Vélo',
  'workouts.walk': 'Marche',
  'workouts.hike': 'Randonnée',
  'workouts.swim': 'Natation',
  'workouts.other': 'Autre',
  'workouts.route': 'Itinéraire',
  'workouts.bestPace': 'Meilleure allure',
  'workouts.maxSpeed': 'Vitesse max',
  'workouts.elevationLoss': 'Dénivelé négatif',
  'workouts.trainingLoad': 'Charge d\'entraînement',
  'workouts.device': 'Appareil',
  'workouts.personalRecord': 'Record personnel !',
  'workouts.rating': 'Évaluation',
  'workouts.close': 'Fermer',
  'workouts.cameraUnavailable': 'Caméra indisponible. Vérifiez les permissions.',
  'workouts.startingCamera': 'Démarrage de la caméra...',
  'workouts.processing': 'Traitement...',
  'workouts.uploadPhoto': 'Ajouter une photo',
  'workouts.limitReached': 'Limite atteinte',
  'workouts.maxPhotosAllowed': 'Maximum {max} photos autorisées',
  'workouts.addPhotosReminder': 'Ajoutez des photos pour vous souvenir de votre entraînement',
  'workouts.offlineSaveMsg': 'Vous êtes hors ligne — l\'entraînement sera enregistré localement et synchronisé plus tard',
  'workouts.savingWorkout': 'Enregistrement...',
  'workouts.workoutSaved': 'Entraînement enregistré !',
  'workouts.savedOffline': 'Enregistré hors ligne — synchronisation à la reconnexion',
  'workouts.workoutFallback': 'Entraînement',
  'workouts.today': 'Aujourd\'hui',
  'workouts.yesterday': 'Hier',
  'workouts.justNow': 'À l\'instant',
  'workouts.minutesAgo': 'Il y a {n} min',
  'workouts.hoursAgo': 'Il y a {n} h',
  'workouts.daysAgo': 'Il y a {n} j',
  'workouts.unknownDate': 'Date inconnue',
  'workouts.invalidDate': 'Date invalide',
  'workouts.greeting.morning1': 'Bonjour, {name} !',
  'workouts.greeting.morning2': 'Debout et en forme, {name} !',
  'workouts.greeting.afternoon1': 'Bon après-midi, {name} !',
  'workouts.greeting.afternoon2': 'Salut {name} !',
  'workouts.greeting.evening1': 'Bonsoir, {name} !',
  'workouts.greeting.evening2': 'Finissez en force, {name} !',
  'workouts.greeting.night1': 'Session de nuit, {name} ?',
  'workouts.greeting.night2': 'Veilleur nocturne, {name} ?',
  'workouts.timeOfDay.morning': 'matin',
  'workouts.timeOfDay.afternoon': 'après-midi',
  'workouts.timeOfDay.evening': 'soirée',
  'workouts.timeOfDay.night': 'nuit',
  'workouts.kcal': 'kcal',
  'workouts.photoSaved': 'Enregistré · {n} photo{plural}',
  'workouts.photoAlt': 'Photo d\'entraînement {n}',
  // Analytics/Intelligence Page (French)
  'analytics.title': 'Intelligence',
  'analytics.loading': 'Chargement de vos données...',
  'analytics.welcome': 'Bienvenue dans votre Hub Intelligence',
  'analytics.startTracking': 'Commencez à suivre votre progression pour voir des insights personnalisés.',
  'analytics.weight': 'Poids',
  'analytics.bodyFat': 'Masse grasse',
  'analytics.leanMass': 'Masse maigre',
  'analytics.calories': 'Calories',
  'analytics.training': 'Entraînement',
  'analytics.recovery': 'Récupération',
  'analytics.metric': 'Métrique',
  'analytics.trackBodyWeight': 'Suivre le poids',
  'analytics.fatPercentage': 'Pourcentage de graisse',
  'analytics.muscleMass': 'Masse musculaire',
  'analytics.dailyIntake': 'Apport quotidien',
  'analytics.workoutActivity': 'Activité sportive',
  'analytics.calorieBalance': 'Équilibre calorique',
  'analytics.logMoreData': 'Enregistrer plus de données',
  'analytics.weightStable': 'Poids stable',
  'analytics.weightUp': 'Poids en hausse',
  'analytics.weightDown': 'Poids en baisse',
  'analytics.bodyFatDown': 'Masse grasse en baisse',
  'analytics.bodyFatUp': 'Masse grasse en hausse',
  'analytics.bodyFatStable': 'Masse grasse stable',
  'analytics.buildingMuscle': 'Développement musculaire',
  'analytics.muscleDeclining': 'Masse musculaire en baisse',
  'analytics.muscleMaintained': 'Masse musculaire maintenue',
  'analytics.calorieIntake': 'Votre apport calorique',
  'analytics.trainingActivity': 'Votre activité sportive',
  'analytics.recoveryStatus': 'Votre état de récupération',
  'analytics.performanceIntelligence': 'Intelligence de performance',
  'analytics.dataPointDetails': 'Détails du point de données',
  'analytics.sleep': 'Sommeil',
  'analytics.water': 'Eau',
  'analytics.tapChartBreakdown': 'Appuyez sur un point du graphique pour voir le détail',
  'analytics.close': 'Fermer',
  'analytics.trendLine': 'Ligne de tendance',
  'analytics.trendLineDesc': 'Lisse les fluctuations quotidiennes pour montrer la tendance générale',
  'analytics.on': 'Activé',
  'analytics.off': 'Désactivé',
  'analytics.cachedData': 'Données en cache',
  'analytics.viewingCachedData': 'Vous consultez des données analytiques en cache',
  'analytics.trend.increasing': 'En hausse',
  'analytics.trend.growing': 'En croissance',
  'analytics.trend.rising': 'En augmentation',
  'analytics.trend.decreasing': 'En baisse',
  'analytics.trend.declining': 'En déclin',
  'analytics.trend.dropping': 'En chute',
  'analytics.trend.stableLabel': 'Stable',
  'analytics.aiInsight': 'Insight IA',
  'analytics.restRecovery': 'Repos et récupération',
  'analytics.selectToAnalyze': 'Sélectionnez ce que vous souhaitez analyser :',
  'analytics.loadingData': 'Chargement des données...',
  'analytics.noDataYet': 'Aucune donnée {metric} pour le moment',
  'analytics.addMeasurements': 'Ajoutez des mesures pour voir votre progression',
  'analytics.range': 'Période',
  'analytics.insight.weightUp': 'Votre poids a augmenté récemment. Si votre objectif est la perte de gras, envisagez de réduire légèrement les calories ou d\'augmenter l\'activité.',
  'analytics.insight.weightDown': 'Beau progrès ! Votre poids baisse. Continuez à maintenir votre routine actuelle.',
  'analytics.insight.weightStable': 'Votre poids est stable. C\'est bien si vous êtes en phase de maintien, ou ajustez votre apport si vous souhaitez du changement.',
  'analytics.insight.bodyFatDown': 'Excellent ! Votre pourcentage de masse grasse diminue, ce qui signifie que vous perdez du gras tout en préservant le muscle.',
  'analytics.insight.bodyFatUp': 'La masse grasse a légèrement augmenté. Concentrez-vous sur les aliments complets et un exercice régulier pour revenir sur la bonne voie.',
  'analytics.insight.bodyFatStable': 'La masse grasse est stable. Pour la modifier, ajustez votre nutrition ou l\'intensité de l\'entraînement.',
  'analytics.insight.leanMassUp': 'Vous construisez du muscle ! Continuez votre excellent travail d\'entraînement et d\'apport en protéines.',
  'analytics.insight.leanMassDown': 'La masse musculaire peut diminuer. Assurez-vous de manger suffisamment de protéines et de vous entraîner régulièrement.',
  'analytics.insight.leanMassStable': 'La masse musculaire est maintenue. Pour en développer plus, concentrez-vous sur la surcharge progressive et une nutrition adéquate.',
  'analytics.insight.caloriesAvg': 'Vous consommez en moyenne {calories} calories par jour. Suivez régulièrement pour voir les tendances et optimiser votre nutrition.',
  'analytics.insight.trainingCount': 'Vous avez terminé {count} entraînements. La régularité est la clé pour atteindre vos objectifs !',
  'analytics.insight.trainingNone': 'Commencez à enregistrer vos entraînements pour suivre vos progrès et voir les tendances.',
  'analytics.insight.recovery': 'La récupération est essentielle pour progresser. Suivez votre sommeil, vos jours de repos et votre état pour optimiser vos performances.',
  'analytics.insight.default': 'Suivez votre progression régulièrement pour débloquer des insights personnalisés sur votre parcours fitness.',
  'analytics.explanation.weight': 'Votre poids corporel dans le temps. Le suivi hebdomadaire aide à identifier les tendances plutôt que les fluctuations quotidiennes.',
  'analytics.explanation.bodyFat': 'Le pourcentage de votre corps composé de masse grasse. Plus bas n\'est pas toujours mieux — les plages saines varient selon le genre et les objectifs.',
  'analytics.explanation.leanMass': 'Tout dans votre corps qui n\'est pas du gras : muscles, os, organes et eau. L\'augmenter signifie que vous construisez du muscle !',
  'analytics.explanation.calories': 'L\'énergie des aliments que vous consommez quotidiennement. Adapter votre apport à vos objectifs est essentiel pour la perte de gras, la prise de muscle ou le maintien.',
  'analytics.explanation.training': 'Votre activité sportive dans le temps. La régularité compte plus que l\'intensité — visez un exercice régulier chaque semaine.',
  'analytics.explanation.recovery': 'La capacité de votre corps à récupérer après les entraînements. Une bonne récupération signifie de meilleures performances et moins de blessures.',
  'analytics.explanation.default': 'Sélectionnez une métrique ci-dessus pour voir des insights détaillés sur votre progression.',
  'analytics.bodyComposition': 'Composition corporelle',
  'analytics.weightProgress': 'Poids & Progrès',
  'analytics.noBodyData': 'Aucune donnée corporelle',
  'analytics.logWeightToTrack': 'Enregistrez votre poids pour suivre vos progrès',
  'analytics.currentKg': 'Actuel (kg)',
  'analytics.trend': 'Tendance',
  'analytics.losing': 'Perte',
  'analytics.gaining': 'Prise',
  'analytics.progress': 'Progrès',
  'analytics.lostWeight': 'Vous avez perdu {weight}kg. Continuez votre excellent travail !',
  'analytics.gainedWeight': 'Le poids a augmenté de {weight}kg. Révisez vos objectifs nutritionnels.',
  'analytics.weightStableMsg': 'Le poids est stable. La régularité est la clé pour atteindre vos objectifs.',
  'analytics.nutritionAnalysis': 'Analyse nutritionnelle',
  'analytics.yourEatingHabits': 'Vos habitudes alimentaires',
  'analytics.noNutritionData': 'Aucune donnée nutritionnelle',
  'analytics.logMealsProgress': 'Commencez à enregistrer vos repas pour voir comment votre nutrition affecte vos progrès',
  'analytics.dailyAverage': 'Moyenne quotidienne :',
  'analytics.caloriesUnit': 'calories',
  'analytics.proteinIntake': 'Apport en protéines',
  'analytics.proteinIntakeTip': 'Les protéines aident à construire et maintenir le muscle',
  'analytics.carbTiming': 'Timing des glucides',
  'analytics.carbTimingTip': 'Consommer des glucides autour des entraînements pour l\'énergie',
  'analytics.fatQuality': 'Qualité des lipides',
  'analytics.fatQualityTip': 'Choisir des graisses saines d\'aliments complets',
  'analytics.metabolicStability': 'Stabilité métabolique',
  'analytics.avgKcalPerDay': 'Moy. {calories} kcal • {protein}g protéines par jour',
  'analytics.calorieBalanceTip': 'À quel point vous êtes proche de votre objectif calorique quotidien',
  'analytics.dailyAverageSummary': '{calories} calories, {protein}g protéines, {carbs}g glucides, {fat}g lipides',
  'analytics.trainingOverview': 'Aperçu de l\'entraînement',
  'analytics.yourWorkouts': 'Vos entraînements',
  'analytics.noWorkoutsLogged': 'Aucun entraînement enregistré',
  'analytics.startTrackingWorkouts': 'Commencez à suivre vos entraînements pour voir vos progrès sportifs',
  'analytics.totalLabel': 'Total :',
  'analytics.workoutsMinutesAvg': '{workouts} entraînements · {duration} minutes · {avg} min en moyenne',
  'analytics.trainingVolume': 'Volume d\'entraînement',
  'analytics.units': 'unités',
  'analytics.totalWorkload': 'Charge totale sur tous les entraînements',
  'analytics.recoveryScore': 'Score de récupération',
  'analytics.howWellRecover': 'Qualité de récupération de votre corps',
  'analytics.overtrainingRadar': 'Radar de surmenage',
  'analytics.balanced': 'Équilibré',
  'analytics.radarVolume': 'Volume',
  'analytics.radarRecovery': 'Récupération',
  'analytics.radarSleep': 'Sommeil',
  'analytics.radarCalories': 'Calories',
  'analytics.radarStress': 'Stress',
  // Profile Page (French)
  'profile.editProfile': 'Modifier le profil',
  'profile.moreOptions': 'Plus d\'options',
  'profile.settings': 'Paramètres',
  'profile.signOut': 'Déconnexion',
  'profile.resetEverything': 'Tout réinitialiser',
  'profile.deleteAccount': 'Supprimer le compte',
  'profile.uploadAvatar': 'Télécharger un avatar',
  'profile.changeAvatar': 'Changer l\'avatar',
  'profile.yourName': 'Votre nom',
  'profile.currentWeight': 'Poids actuel',
  'profile.targetWeight': 'Poids cible',
  'profile.gender': 'Genre',
  'profile.dailyCalorieTarget': 'Objectif calorique quotidien',
  'profile.autoCalculation': 'Laisser vide pour un calcul automatique',
  'profile.excellent': 'Excellent !',
  'profile.goodProgress': 'Bonne progression',
  'profile.keepTracking': 'Continuez !',
  'profile.consistency': 'Régularité',
  'profile.progressPhotos': 'Photos de progression',
  'profile.addPhoto': 'Ajouter une photo',
  'profile.bodyComposition': 'Composition corporelle',
  'profile.streak': 'Série',
  'profile.days': 'jours',
  'profile.level': 'Niveau',
  'profile.buildingHabits': 'Construire de meilleures habitudes, jour après jour',
  'profile.xpProgress': 'Progression XP',
  'profile.myAccount': 'Mon compte',
  'profile.improving': 'en progression',
  'profile.stable': 'stable',
  'profile.declining': 'en baisse',
  'profile.weightTrendingDown': 'Poids en baisse',
  'profile.weightTrendingUp': 'Poids en hausse',
  'profile.keepLogging': 'Continuez à enregistrer vos repas et entraînements pour voir vos progrès.',
  'profile.trainingStats': 'Statistiques d\'entraînement',
  'profile.workouts': 'Entraînements',
  'profile.daysTracked': 'Jours suivis',
  'profile.consistencyScore': 'Score de régularité',
  'profile.consistencyExcellent': 'Excellent ! Suivi presque quotidien.',
  'profile.consistencyGood': 'Bonne progression ! Continuez à construire l\'habitude.',
  'profile.consistencyBuilding': 'Construction d\'habitudes. Essayez de suivre quotidiennement.',
  'profile.consistencyStart': 'Commencez à suivre repas, entraînements ou poids pour développer la régularité.',
  'profile.identitySnapshot': 'Aperçu d\'identité',
  'profile.export': 'Exporter',
  'profile.totalXP': 'XP Total',
  'profile.nutritionScore': 'Score nutritionnel',
  'profile.photos': 'Photos',
  'profile.meals': 'Repas',
  'profile.excellentTracking': 'Excellent ! Suivi presque quotidien.',
  'profile.goodProgressHabit': 'Bonne progression ! Continuez à construire l\'habitude.',
  'profile.buildingHabitsDaily': 'Construction d\'habitudes. Essayez de suivre quotidiennement.',
  'profile.startTracking': 'Commencez à suivre repas, entraînements ou poids pour développer la régularité.',
  'profile.resetSuccess': 'Application réinitialisée avec succès !',
  'profile.resetSuccessDesc': 'Toutes vos données ont été effacées.',
  'profile.resetFailed': 'Échec de la réinitialisation',
  'profile.resetFailedRetry': 'Échec de la réinitialisation. Veuillez réessayer.',
  'profile.deleteAccountSuccess': 'Compte supprimé avec succès',
  'profile.deleteAccountSuccessDesc': 'Votre compte et toutes vos données ont été définitivement supprimés.',
  'profile.deleteAccountFailed': 'Échec de la suppression du compte',
  'profile.deleteAccountFailedRetry': 'Échec de la suppression du compte. Veuillez réessayer.',
  'profile.journeyToday': 'Voici votre parcours aujourd\'hui.',
  'profile.resetApp': 'Réinitialiser l\'application ?',
  'profile.resetAppDesc': 'Cela supprimera définitivement toutes vos données fitness, y compris les repas, les entraînements, les photos de progression, les mesures et les objectifs. Votre compte restera, mais toutes les données seront effacées. Cette action est irréversible.',
  'profile.resetting': 'Réinitialisation...',
  'profile.deleteItem.profile': 'Votre profil et paramètres',
  'profile.deleteItem.meals': 'Tous les repas et journaux nutritionnels',
  'profile.deleteItem.workouts': 'Tous les entraînements et données d\'exercice',
  'profile.deleteItem.photos': 'Photos de progression et mesures',
  'profile.deleteItem.goals': 'Objectifs et réalisations',
  'profile.deleteCannotUndo': 'Cette action est irréversible.',
  'profile.deleteNeedNewAccount': 'Vous devrez créer un nouveau compte pour utiliser l\'application à nouveau.',
  'profile.bodyFatEstimatedAt': 'masse grasse estimée à',
  'profile.excellentConsistency': 'excellente régularité',
  'profile.steadyProgressEvolution': 'progression régulière',
  'profile.keepLoggingEvolution': 'Continuez à enregistrer vos repas et entraînements pour voir vos insights d\'évolution.',
  'profile.stayConsistentTracking': 'Restez régulier dans votre suivi.',
  'profile.aiEvolutionSummary': 'Résumé de l\'évolution IA',
  'profile.milestones': 'Étapes clés',
  'profile.achieved': 'atteint',
  'profile.loadingMilestones': 'Chargement des étapes…',
  'profile.goalArchitecture': 'Architecture des objectifs',
  'profile.primaryGoalLabel': 'Objectif principal',
  'profile.custom': 'Personnalisé',
  'profile.auto': 'Auto',
  'profile.proteinTarget': 'Objectif protéines',
  'profile.workoutDaysPerWeek': 'jours d\'entraînement/semaine',
  'profile.aiBodyComposition': 'Composition corporelle IA',
  'profile.setup': 'Configurer',
  'profile.uploadToEnableAnalysis': 'Téléchargez des photos de progression pour activer l\'analyse de composition corporelle',
  'profile.uploadForEstimates': 'Téléchargez des photos de progression pour obtenir des estimations de composition corporelle par IA',
  'profile.update': 'Mettre à jour',
  'profile.photoPoweredEstimation': 'Estimation basée sur les photos avec indice de confiance',
  'profile.bodyFat': 'Masse grasse',
  'profile.estimatedRange': 'Plage estimée',
  'profile.muscleTone': 'Tonus musculaire',
  'profile.aiEstimationFromPhotos': 'Estimation IA à partir des photos téléchargées',
  'profile.transformationArchive': 'Archives de transformation',
  'profile.upload': 'Télécharger',
  'profile.loadingPhotos': 'Chargement des photos…',
  'profile.uploadForAnalysis': 'Téléchargez des photos de progression pour l\'analyse de composition corporelle IA.',
  'profile.uploadFirstPhoto': 'Téléchargez votre première photo',
  'profile.viewAll': 'Voir tout',
  'profile.category.nutrition': 'Nutrition',
  'profile.category.training': 'Entraînement',
  'profile.category.habit': 'Habitude',
  'profile.microExperiments': 'Micro-expériences',
  'profile.activeLabel': 'Active',
  'profile.experimentsReady': 'expériences prêtes',
  'profile.aiPoweredExperiments': 'Expériences IA adaptées à vos objectifs',
  'profile.generating': 'Génération...',
  'profile.generate': 'Générer',
  'profile.activeExperiment': 'Expérience active',
  'profile.left': 'restant',
  'profile.timeProgress': 'Progression temporelle',
  'profile.dailyActions': 'Actions quotidiennes',
  'profile.completing': 'Finalisation...',
  'profile.markAsCompleted': 'Marquer comme terminé',
  'profile.done': 'Terminé',
  'profile.whatYouWillDo': 'Ce que vous ferez :',
  'profile.starting': 'Démarrage...',
  'profile.completed': 'Terminé',
  'profile.oneAtATime': 'Une à la fois',
  'profile.startExperiment': 'Démarrer l\'expérience',
  'profile.loadingExperiments': 'Chargement des expériences…',
  'profile.noExperiments': 'Pas encore d\'expériences',
  'profile.tapGenerateAbove': 'Appuyez sur Générer ci-dessus pour créer des expériences personnalisées basées sur vos objectifs',
  'profile.tapForDetailsOneActive': 'Appuyez sur une expérience pour voir les détails • Une seule expérience active à la fois',
  'profile.dayExperiment': 'jours d\'expérience',
  'profile.expectedOutcome': 'Résultat attendu',
  'profile.whyItWorks': 'Pourquoi ça marche',
  'profile.tipsForSuccess': 'Conseils pour réussir',
  'profile.startThisExperiment': 'Démarrer cette expérience',
  'profile.completeCurrentFirst': 'Terminez d\'abord l\'expérience en cours',
  'profile.progressPhoto': 'Photo de progression',
  'profile.photoStoredSecurely': 'Photo stockée en toute sécurité',
  'profile.date': 'Date',
  'profile.bodyWeight': 'Poids corporel',
  'profile.bmi.severelyUnderweight': 'Insuffisance pondérale sévère',
  'profile.bmi.underweight': 'Insuffisance pondérale',
  'profile.bmi.normalWeight': 'Poids normal',
  'profile.bmi.overweight': 'Surpoids',
  'profile.bmi.obese1': 'Obésité (Classe I)',
  'profile.bmi.obese2': 'Obésité (Classe II)',
  'profile.bmi.obese3': 'Obésité (Classe III)',
  'profile.range': 'Plage',
  'profile.muscleMass': 'Masse musculaire',
  'profile.estimatedLeanMass': 'Masse maigre estimée',
  'profile.leanMassDescription': 'Basé sur le poids corporel moins la masse grasse estimée',
  'profile.detectedChanges': 'Changements détectés',
  'profile.notes': 'Notes',
  'profile.visionLanguageModel': 'Modèle Vision-Langage',
  'profile.bodyCompositionFromPhoto': 'Composition corporelle estimée à partir de l\'analyse photo',
  'profile.aiEstimatesDisclaimer': 'Les estimations IA sont approximatives. Pour des mesures précises, consultez un professionnel de santé ou utilisez des scans DEXA.',
  'profile.highlightedPhoto': 'Photo mise en avant',
  'profile.deletePhoto': 'Supprimer la photo',
  'profile.deleteThisPhoto': 'Supprimer cette photo ?',
  'profile.deletePhotoDesc': 'Cette photo et ses données d\'analyse IA (estimation de masse grasse, poids, notes) seront définitivement supprimées. Cette action est irréversible.',
  'profile.deleting': 'Suppression...',
  'profile.deletePermanently': 'Supprimer définitivement',
  'profile.allPhotos': 'Toutes les photos',
  'profile.tapToViewDetails': 'Appuyez sur une photo pour voir les détails',
  'profile.selectImageFile': 'Veuillez sélectionner un fichier image',
  'profile.imageLessThan2MB': 'L\'image doit faire moins de 2 Mo',
  'profile.avatarUpdated': 'Avatar mis à jour !',
  'profile.avatarUploadFailed': 'Échec du téléchargement de l\'avatar',
  'profile.currentWeightRequiredToast': 'Le poids actuel est requis',
  'profile.currentWeightRequiredDesc': 'Veuillez entrer votre poids actuel pour calculer des objectifs caloriques précis.',
  'profile.goalWeightMismatch': 'Incohérence entre l\'objectif et le poids cible',
  'profile.adjustGoalOrWeight': 'Veuillez ajuster l\'objectif ou le poids cible.',
  'profile.validation.targetWeightRange': 'Le poids cible doit rester entre 30kg et 300kg pour une planification sûre.',
  'profile.validation.fatLossTargetAbove': 'Pour la perte de gras, la cible doit être inférieure à votre poids actuel',
  'profile.validation.muscleGainTargetBelow': 'Pour le gain musculaire, la cible doit être supérieure à votre poids actuel',
  'profile.validation.maintenanceClose': 'Le maintien fonctionne mieux avec un poids cible proche de l\'actuel (±2kg). Utilisez Perte de gras ou Gain musculaire pour des changements plus importants.',
  'profile.validation.recompositionClose': 'La recomposition fonctionne mieux dans ±5kg du poids actuel. Utilisez Perte de gras/Gain musculaire pour des changements plus importants.',
  'profile.tapToChangePhoto': 'Appuyez pour changer la photo',
  'profile.displayName': 'Nom d\'affichage *',
  'profile.emailLabel': 'E-mail',
  'profile.emailCannotBeChanged': 'L\'e-mail ne peut pas être modifié',
  'profile.currentWeightLabel': 'Poids actuel *',
  'profile.weightPlaceholder': 'ex. 70',
  'profile.currentWeightRequired': 'Le poids actuel est requis.',
  'profile.heightCm': 'Taille (cm)',
  'profile.heightPlaceholder': 'ex. 175',
  'profile.selectPlaceholder': 'Sélectionner...',
  'profile.male': 'Homme',
  'profile.female': 'Femme',
  'profile.birthDate': 'Date de naissance',
  'profile.biologicalSex': 'Sexe biologique',
  'profile.activity.sedentaryDesc': 'Sédentaire (peu ou pas d\'exercice)',
  'profile.activity.lightDesc': 'Léger (1-3 jours/semaine)',
  'profile.activity.moderateDesc': 'Modéré (3-5 jours/semaine)',
  'profile.activity.activeDesc': 'Actif (6-7 jours/semaine)',
  'profile.activity.veryActiveDesc': 'Très actif (intense quotidien)',
  'profile.targetWeightKg': 'Poids cible (kg)',
  'profile.dailyCalories': 'Calories quotidiennes',
  'profile.autoCalc': 'Auto-calc',
  'profile.leaveEmptyAutoCalc': 'Laisser vide pour calcul automatique',
  'profile.aiCalcDescription': 'Laisser vide pour des calories calculées par IA selon votre profil, activité et objectif.',
  'profile.customMacroTargets': 'Objectifs macro personnalisés',
  'profile.overrideMacros': 'Remplacer les protéines, glucides et lipides auto-calculés',
  'profile.macroAutoCalcDescription': 'Laissez tout champ vide pour un calcul automatique de niveau médical basé sur vos métriques corporelles, niveau d\'activité et objectif. Notre algorithme utilise l\'équation de Mifflin-St Jeor avec une répartition des macronutriments spécifique à l\'objectif.',
  'profile.proteinG': 'Protéines (g)',
  'profile.proteinTip.fatLoss': 'Des protéines élevées préservent le muscle',
  'profile.proteinTip.muscleGain': 'Cruciales pour la synthèse musculaire',
  'profile.proteinTip.recomposition': 'Élevées pour des objectifs simultanés',
  'profile.proteinTip.maintenance': 'Soutient la masse maigre',
  'profile.autoCalcProteinExample': 'Auto-calc (ex. 150g)',
  'profile.gPerDay': 'g/jour',
  'profile.carbsG': 'Glucides (g)',
  'profile.carbsTip.fatLoss': 'Moins de glucides accélère la perte de gras',
  'profile.carbsTip.muscleGain': 'Alimente les séances d\'entraînement intenses',
  'profile.carbsTip.default': 'Source d\'énergie principale',
  'profile.autoCalcCarbsExample': 'Auto-calc (ex. 250g)',
  'profile.fatG': 'Lipides (g)',
  'profile.fatTip.fatLoss': 'Essentiels pour la santé hormonale',
  'profile.fatTip.muscleGain': 'Soutient la testostérone et la récupération',
  'profile.fatTip.default': 'Acides gras essentiels et vitamines',
  'profile.autoCalcFatExample': 'Auto-calc (ex. 65g)',
  'profile.estimatedMacroSplit': 'Répartition macro estimée',
  'profile.saveChanges': 'Enregistrer les modifications',
  'profile.photoDeleted': 'Photo supprimée',
  'profile.couldNotDeletePhoto': 'Impossible de supprimer la photo. Veuillez réessayer.',
  'profile.sessionExpired': 'Votre session a expiré. Veuillez vous reconnecter.',
  'profile.noDeletePermission': 'Vous n\'avez pas la permission de supprimer cette photo.',
  'profile.tooManyRequests': 'Trop de requêtes. Veuillez patienter un instant et réessayer.',
  'profile.serverError': 'Erreur serveur. Veuillez réessayer plus tard.',
  'profile.networkError': 'Erreur réseau',
  'profile.checkConnection': 'Vérifiez votre connexion internet et réessayez.',
  'profile.deleteFailed': 'Échec de la suppression',
  'profile.experimentsGenerated': 'expériences générées !',
  'profile.basedOnGoalsHabits': 'Basées sur vos objectifs et habitudes.',
  'profile.noNewExperiments': 'Aucune nouvelle expérience générée',
  'profile.tryCompleteFirst': 'Essayez d\'abord de terminer les expériences existantes, puis générez-en de nouvelles.',
  'profile.failedGenerateExperiments': 'Échec de la génération des expériences',
  'profile.failedCompleteExperiment': 'Échec de la complétion de l\'expérience',
  'profile.experimentCompleted': 'Expérience terminée ! 🎉',
  'profile.generatingNewExperiments': 'Beau travail ! Génération de nouvelles expériences personnalisées...',
  'profile.completedOnTime': '🎯 Terminé à temps — récompense complète !',
  'profile.completedEarly': 'Terminé en avance — récompense partielle. La prochaine fois, essayez de finir à temps pour plus !',
  'profile.failedCompleteExperimentRetry': 'Échec de la complétion de l\'expérience. Veuillez réessayer.',
  'profile.activeExperimentExists': 'Une expérience active existe déjà',
  'profile.experimentAlreadyInProgress': 'Vous avez déjà une expérience en cours.',
  'profile.failedStartExperiment': 'Échec du démarrage de l\'expérience',
  'profile.experimentStarted': 'Expérience démarrée !',
  'profile.experimentStartedDesc': 'jours pour terminer. Bonne chance !',
  'profile.failedStartExperimentRetry': 'Échec du démarrage de l\'expérience. Veuillez réessayer.',
  'profile.goalUpdated': 'Objectif mis à jour !',
  'profile.goalUpdatedDesc': 'Votre objectif principal a été mis à jour.',
  'profile.failedUpdateGoal': 'Échec de la mise à jour de l\'objectif',
  'profile.failedUpdateGoalRetry': 'Échec de la mise à jour de l\'objectif. Veuillez réessayer.',
  'profile.profileUpdated': 'Profil mis à jour !',
  'profile.profileUpdatedDesc': 'Votre profil a été enregistré avec succès.',
  'profile.profileUpdateFailed': 'Échec de la mise à jour du profil',
  'profile.pleaseTryAgain': 'Veuillez réessayer.',
  'profile.profileUpdateFailedRetry': 'Échec de la mise à jour du profil. Veuillez réessayer.',
  'profile.failedToLoadProfile': 'Échec du chargement du profil',
  'profile.defaultName': 'Utilisateur',
  'profile.xp': 'XP',
  'profile.ai': 'IA',
  'profile.bf': 'MG',
  'profile.kg': 'kg',
  'profile.bmi': 'IMC',
  'profile.target': 'Cible',
  'profile.notAvailable': '--',
  'profile.deleteAccount.warning': 'Cela va',
  'profile.deleteAccount.permanentlyDelete': 'supprimer définitivement votre compte',
  'profile.deleteAccount.allDataIncluding': 'et TOUTES les données associées incluant :',
  'profile.macroOverrideDesc': 'Remplacer le calcul automatique des protéines, glucides et lipides',
  'profile.macroInfoBanner': 'Laissez n\'importe quel champ vide pour un calcul automatique de niveau médical basé sur vos métriques corporelles, niveau d\'activité et objectif. Notre algorithme utilise l\'équation de Mifflin-St Jeor avec une répartition des macronutriments spécifique à l\'objectif.',
  'profile.proteinLabel': 'Protéines (g)',
  'profile.carbsLabel': 'Glucides (g)',
  'profile.fatLabel': 'Lipides (g)',
  'profile.adjustGoal': 'Ajuster l\'objectif',
  'profile.adjustGoalDesc': 'Mettez à jour vos objectifs et cibles de remise en forme',
  'profile.current': 'Actuel',
  'profile.editProfileDesc': 'Mettez à jour les informations de votre profil',
  'profile.errors.fetchFailed': 'Échec du chargement du profil',
  'profile.errors.nonJsonResponse': 'Le serveur a renvoyé une réponse non-JSON. Veuillez réessayer.',
  'profile.at': 'à',
  'common.unknownError': 'Erreur inconnue',
  'notifications.errors.fetchFailed': 'Échec du chargement des notifications',
  'notifications.errors.loadFailed': 'Impossible de charger les notifications',
  'notifications.errors.markReadFailed': 'Échec du marquage comme lu',

  'notifications.title': 'Notifications',
  'notifications.unread': 'non lues',
  'notifications.allCaughtUp': 'Tout est à jour !',
  'notifications.markAllRead': 'Tout marquer comme lu',
  'notifications.noNotifications': 'Aucune notification',
  'notifications.willNotifyDesc': 'Nous vous notifierons quand quelque chose d\'important se produit',

  // Iron Coach Tabs
  'coach.tabs.progress': 'Progrès',
  'coach.tabs.planner': 'Planificateur',
  'coach.tabs.chat': 'Discussion',
  'coach.progress.subtitle': 'Suivez vos gains de force',
  'coach.planner.subtitle': 'Votre plan d\'entraînement hebdomadaire',

  // Progress Tracker (Weight)
  'progress.muscle.chest': 'Poitrine',
  'progress.muscle.back': 'Dos',
  'progress.muscle.shoulders': 'Épaules',
  'progress.muscle.biceps': 'Biceps',
  'progress.muscle.triceps': 'Triceps',
  'progress.muscle.legs': 'Jambes',
  'progress.muscle.glutes': 'Fessiers',
  'progress.muscle.core': 'Abdominaux',
  'progress.muscle.calves': 'Mollets',
  'progress.muscle.forearms': 'Avant-bras',
  'progress.muscle.fullBody': 'Corps complet',
  'progress.muscle.other': 'Autre',
  'progress.effort.easy': 'Facile',
  'progress.effort.moderate': 'Modéré',
  'progress.effort.hard': 'Difficile',
  'progress.effort.max': 'Max',
  'progress.effort.failure': 'Échec',
  'progress.stats.volume': 'Volume',
  'progress.stats.sets': 'Séries',
  'progress.stats.reps': 'Reps',
  'progress.stats.prs': 'PRs',
  'progress.stats.volumeDesc': 'séries × reps × poids',
  'progress.week': 'Semaine',
  'progress.noLogs': 'Aucun log cette semaine',
  'progress.tapToLog': 'Appuyez + pour logger votre premier exercice',
  'progress.maxWeight': 'Max',
  'progress.est1rm': '1RM Est.',
  'progress.totalSets': 'Séries totales',
  'progress.entry': 'entrée',
  'progress.entries': 'entrées',
  'progress.recentPRs': 'Records personnels récents',
  'progress.pr.weight': 'PR Poids',
  'progress.pr.volume': 'PR Volume',
  'progress.pr.reps': 'PR Reps',
  'progress.pr.est1rm': 'PR 1RM Est.',
  'progress.pr.sets': 'PR Séries',
  'progress.logExercise': 'Logger l\'exercice',
  'progress.editEntry': 'Modifier l\'entrée',
  'progress.form.exercise': 'Exercice',
  'progress.form.muscleGroup': 'Groupe musculaire',
  'progress.form.weightKg': 'Poids (kg)',
  'progress.form.maxWeightKg': 'Poids max (kg)',
  'progress.form.minWeightKg': 'Poids min (kg)',
  'progress.form.reps': 'Reps',
  'progress.form.sets': 'Séries',
  'progress.form.rpe': 'RPE',
  'progress.form.effort': 'Effort',
  'progress.form.restSec': 'Repos (sec)',
  'progress.form.notes': 'Notes',
  'progress.placeholder.exercise': 'ex. Développé couché, Soulevé de terre...',
  'progress.delete.title': 'Supprimer ce log ?',
  'progress.delete.desc': 'Cette action est irréversible',
  'progress.toast.nameRequired': 'Le nom de l\'exercice est requis',
  'progress.toast.nameTooLong': 'Nom trop long (max 100 caractères)',
  'progress.toast.weightPositive': 'Le poids doit être supérieur à 0 kg',
  'progress.toast.weightTooHigh': 'Poids irréaliste (max 2000 kg)',
  'progress.toast.repsMin': 'Au moins 1 rep',
  'progress.toast.repsTooHigh': 'Reps irréalistes (max 100)',
  'progress.toast.setsMin': 'Au moins 1 série',
  'progress.toast.setsTooHigh': 'Séries irréalistes (max 50)',
  'progress.toast.maxWeightConflict': 'Le poids max ne peut pas être inférieur au poids de travail',
  'progress.toast.maxWeightConflictDesc': 'Le poids max est votre rep la plus lourde',
  'progress.toast.minWeightConflict': 'Le poids min ne peut pas être supérieur au poids de travail',
  'progress.toast.minWeightConflictDesc': 'Le poids min est votre série d\'échauffement la plus légère',
  'progress.toast.minMaxConflict': 'Le poids min ne peut pas être supérieur au poids max',
  'progress.toast.rpeEffortConflict': 'Conflit RPE et effort',
  'progress.toast.rpeEffortConflictDesc': 'RPE {rpe} = {level}, mais effort = {effort}. Ajustez l\'un des deux.',
  'progress.toast.failedSave': 'Échec de l\'enregistrement — vérifiez votre connexion',
  'progress.toast.failedDelete': 'Échec de la suppression — vérifiez votre connexion',
  'progress.toast.newPR': '🎉 Nouveau record personnel !',
  'progress.toast.prOnExercise': 'PR {type} sur {exercise} !',
  'progress.toast.progressLogged': 'Progrès enregistré',
  'progress.toast.deleted': 'Supprimé',
  'progress.toast.failedToSave': 'Échec de l\'enregistrement',
  'progress.toast.failedToDelete': 'Échec de la suppression',

  'scanner.scanFood': 'Scanner alimentaire',
  'scanner.takePhotoAnalysis': 'Prenez une photo de votre repas pour une analyse IA',
  'scanner.photoFood': 'Photo alimentaire',
  'scanner.openCamera': 'Ouvrir la caméra',
  'scanner.positionFoodFrame': 'Placez la nourriture dans le cadre',
  'scanner.tapToCapture': 'Appuyez pour capturer',
  'scanner.analyzing': 'Analyse...',
  'scanner.detectingFood': 'Détection des aliments...',
  'scanner.fewSeconds': 'Cela peut prendre quelques secondes',
  'scanner.foodDetected': 'Aliment détecté',
  'scanner.confidence': 'confiance',
  'scanner.servingSize': 'Taille de portion',
  'scanner.macrosAdjusted': 'Macros ajustés à',
  'scanner.detectedItems': 'Éléments détectés :',
  'scanner.adjustItems': 'Ajuster les éléments',
  'scanner.amount': 'Quantité',
  'scanner.itemMacrosRecalc': 'Les macros se recalculent selon les quantités',
  'scanner.resetItems': 'Réinitialiser',
  'scanner.lowConfidence': 'Détection à faible confiance',
  'scanner.lowConfidenceDesc': "Cet aliment n'a pas pu être identifié de manière fiable. Veuillez reprendre la photo avec un meilleur éclairage ou un angle plus clair.",
  'scanner.addToWhichMeal': 'Ajouter à quel repas ?',
  'scanner.takeAnotherPhoto': 'Prendre une autre photo',
  'scanner.somethingWrong': 'Un problème est survenu',
  'scanner.scanWithCamera': 'Scanner avec la caméra',
  'scanner.foodScanner': 'Scanner alimentaire',
  'scanner.scanYourFood': 'Scannez votre aliment',
  'scanner.autoDetectInfo': "Prenez une photo de votre aliment et nous détecterons automatiquement les informations nutritionnelles",
  'scanner.cameraDenied': 'Accès à la caméra refusé. Veuillez autoriser les permissions.',
  'scanner.cameraNotReady': 'Caméra non prête. Veuillez réessayer.',
  'scanner.imageProcessError': 'Échec du traitement de l\'image. Veuillez réessayer.',
  'scanner.addFoodFailed': "Échec de l'ajout de l'aliment. Veuillez réessayer.",
  'scanner.scanBarcode': 'Scanner le code-barres',
  'scanner.openingCamera': 'Ouverture de la caméra...',
  'scanner.cameraUnavailable': 'La caméra n\'est pas disponible sur cet appareil. Entrez le code-barres manuellement.',
  'scanner.noCameraDetected': 'Aucune caméra détectée. Vérifiez les permissions ou entrez le code-barres manuellement.',
  'scanner.alignBarcode': 'Alignez le code-barres dans le cadre',
  'scanner.cameraBlocked': 'L\'autorisation de la caméra est bloquée. Autorisez l\'accès dans les paramètres.',
  'scanner.cannotOpenCamera': 'Impossible d\'ouvrir la caméra. Entrez le code-barres manuellement.',
  'scanner.lookingUpProduct': 'Recherche du produit...',
  'scanner.barcodeNotFound': 'Code-barres introuvable dans la base de données',
  'scanner.lookupFailed': 'Impossible de rechercher le code-barres. Vérifiez la connexion et réessayez.',
  'scanner.enterBarcodeManually': 'Entrez le numéro de code-barres manuellement',
  'scanner.lookingUpDots': 'Recherche...',
  'scanner.lookupBarcode': 'Rechercher le code-barres',
  'scanner.tryTypingManually': 'Essayez de taper le numéro de code-barres manuellement',
  'scanner.enterManually': 'Saisie manuelle',
  'scanner.positionBarcode': 'Positionnez le code-barres dans le cadre',
  'scanner.manual': 'Manuel',
  'scanner.supportedFormats': 'Supportés : EAN-13, UPC-A, EAN-8',
  'scanner.cameraRequired': 'Accès caméra requis',
  'scanner.cameraRequiredDesc': 'Veuillez autoriser l\'accès à la caméra dans les paramètres pour scanner les codes-barres.',
  'scanner.enterBarcodeManual': 'Entrer le code-barres manuellement',
  'scanner.productNotFound': 'Produit introuvable',
  'scanner.barcodeNotInDb': "Ce code-barres n'est pas encore dans notre base de données. Veuillez réessayer.",
  'scanner.scanAgain': 'Scanner à nouveau',
  'scanner.scannerError': 'Erreur du scanner',
  'scanner.youreOffline': 'Vous êtes hors ligne',
  'scanner.barcodeSavedLater': 'Code-barres enregistré pour une recherche ultérieure quand vous serez en ligne.',
  'scanner.enterBarcode': 'Entrer le code-barres',
  'scanner.typeBarcodeFromPackage': 'Tapez le numéro de code-barres sur l\'emballage',
  'scanner.searchProduct': 'Rechercher un produit',
  'scanner.barcodeDigitsInfo': 'Les codes-barres comportent généralement 8 à 14 chiffres',
  'scanner.verified': 'Vérifié',
  'scanner.servingSizeGrams': 'Taille de portion (grammes)',
  'scanner.addToMeal': 'Ajouter au repas',
  'scanner.dataFromOpenFoodFacts': 'Données provenant d\'Open Food Facts',
  'scanner.addQuantityToMeal': 'Ajouter',
  'scanner.addToMealLabel': 'Ajouter à',
  'scanner.alignBarcodeFrame': 'Alignez le code-barres dans le cadre',
  'scanner.enterNumberManual': 'Saisie manuelle du numéro',
  'scanner.supps': 'Suppl.',
  'scanner.addingToMeal': 'Ajout...',
  'scanner.timedOut': 'Délai serveur dépassé. L\'image peut être trop complexe — essayez une photo plus claire.',
  'scanner.serverError': 'Erreur serveur. Veuillez réessayer dans un instant.',
  'scanner.unexpectedResponse': 'Réponse inattendue. Veuillez réessayer.',
  'scanner.noFoodDetected': 'Aucun aliment détecté',
  'scanner.noFoodDetectedDesc': "Cette image ne semble pas contenir d'aliment. Veuillez prendre une photo de votre repas ou d'un aliment.",

  // ── Weekly Planner ──────────────────────────────────────────
  'planner.macro.protein': 'Protéines',
  'planner.macro.carbs': 'Glucides',
  'planner.macro.fat': 'Lipides',
  'planner.macro.cal': 'Cal',
  'planner.whyThisPlan': 'Pourquoi ce plan ?',
  'planner.why.training': 'Entraînement',
  'planner.why.daysPerWeek': '{days} jours/sem.',
  'planner.why.balancedSplit': 'Répartition équilibrée',
  'planner.why.nutrition': 'Nutrition',
  'planner.why.calPerDay': '{cal} cal/jour',
  'planner.why.protein': 'protéines',
  'planner.why.intensity': 'Intensité',
  'planner.why.moderate': 'Modérée',
  'planner.why.steadyProgress': 'Progrès régulier',
  'planner.why.recovery': 'Récupération',
  'planner.why.restDays': '{days} jours de repos',
  'planner.why.essentialForGrowth': 'Essentiel pour la croissance',
  'planner.why.keyFocusAreas': 'Axes clés',
  'planner.week': 'Sem.',
  'planner.buildingPlan': 'Création de votre plan...',
  'planner.tabs.workout': 'Entraînement',
  'planner.tabs.nutrition': 'Nutrition',
  'planner.tabs.recovery': 'Récupération',
  'planner.error.aiUnavailable': 'IA indisponible',
  'planner.error.aiUnavailableDesc': "L'IA Iron Coach est actuellement indisponible. Réessayez plus tard.",
  'planner.error.tryAgain': 'Réessayer',
  'planner.error.somethingWrong': 'Un problème est survenu',
  'planner.error.tryAgainLater': 'Veuillez réessayer plus tard',
  'planner.error.loadingPlan': 'Chargement du plan...',
  'planner.error.loadingPlanDesc': 'Veuillez patienter pendant la génération de votre plan.',
  'planner.badge.aiGenerated': 'Plan généré par l\'IA',
  'planner.badge.auto': '(auto)',
  'planner.badge.cached': 'Plan en cache',
  'planner.workout': 'Entraînement',
  'planner.rest': 'Repos',
  'planner.generating': 'Génération...',
  'planner.weeklyLimit': 'Limite hebdo.',
  'planner.newPlan': 'Nouveau plan ({n}/2)',
  'planner.workoutTab.min': 'min',
  'planner.workoutTab.cal': 'cal',
  'planner.workoutTab.warmUp': 'Échauffement :',
  'planner.workoutTab.restDay': 'Jour de repos',
  'planner.workoutTab.restDayDesc': 'La récupération est le moment de la croissance',
  'planner.nutritionTab.your7DayAvg': 'Votre moyenne sur 7 jours',
  'planner.nutritionTab.planTarget': 'Objectif du plan',
  'planner.nutritionTab.water': '{liters}L d\'eau ({glasses} verres)',
  'planner.nutritionTab.more': '+{count} autres',
  'planner.recoveryTab.sleepTarget': 'Objectif de sommeil',
  'planner.recoveryTab.supplements': 'Suppléments',
  'planner.recoveryTab.noSupplements': 'Aucun supplément prévu',
  'planner.recoveryTab.thisWeeksFocus': 'Focus de la semaine',
  'planner.toast.aiBusy': '⚡ L\'IA est occupée — réessayez dans une minute !',
  'planner.toast.aiBusyTemplate': '⚡ L\'IA est occupée — affichage d\'un plan modèle pour l\'instant',
  'planner.toast.somethingWrong': '⚠️ Un problème est survenu. Réessayez !',
  'planner.error.weeklyLimitReached': 'Vous avez utilisé les 2 générations de plan cette semaine.',
  'planner.workoutTab.setsReps': '{sets} × {reps}',
  'planner.workoutTab.atWeight': '@ {weight}kg',
  'planner.nutritionTab.macroAbbr.protein': 'P',
  'planner.nutritionTab.macroAbbr.carbs': 'G',
  'planner.nutritionTab.macroAbbr.fat': 'L',
  'planner.nutritionTab.macroAbbr.cal': 'cal',
  'planner.dayNames.mon': 'Lun',
  'planner.dayNames.tue': 'Mar',
  'planner.dayNames.wed': 'Mer',
  'planner.dayNames.thu': 'Jeu',
  'planner.dayNames.fri': 'Ven',
  'planner.dayNames.sat': 'Sam',
  'planner.dayNames.sun': 'Dim',
  'planner.weekRange': '{start} – {end}',

  // ── Splash Screen ──────────────────────────────────────────
  'splash.greeting.morning': 'Bonjour',
  'splash.greeting.afternoon': 'Bon après-midi',
  'splash.greeting.evening': 'Bonsoir',
  'splash.greeting.night': 'Bonne nuit',
  'splash.subtext.morning': 'Prêt à atteindre vos objectifs ?',
  'splash.subtext.afternoon': 'Gardez cette dynamique',
  'splash.subtext.evening': 'Temps de réflexion et récupération',
  'splash.subtext.night': 'Reposez-vous bien, champion',
  'splash.preparing': 'Préparation de votre expérience...',
  'splash.fetchingProfile': 'Récupération du profil',
  'splash.loadingNutrition': 'Chargement nutrition',
  'splash.syncingData': 'Synchronisation des données',
  'splash.allSet': 'C\'est prêt ! Appuyez pour continuer',
  'splash.ariaLabel': 'Chargement de Progress Companion',

  // ── Auth ──────────────────────────────────────────────────
  'auth.appTitle': 'Progress Companion',
  'auth.appSubtitle': 'Votre compagnon fitness IA',
  'auth.privacyNote': 'Vos données restent privées',
  'auth.signInEmail': 'Se connecter avec un e-mail',
  'auth.createAccount': 'Créer un compte',
  'auth.back': 'Retour',
  'auth.signIn.heading': 'Se connecter',
  'auth.signIn.subheading': 'Entrez vos identifiants pour continuer',
  'auth.signIn.signingIn': 'Connexion en cours...',
  'auth.signIn.button': 'Se connecter',
  'auth.signUp.heading': 'Créer un compte',
  'auth.signUp.subheading': 'Entrez vos informations pour commencer',
  'auth.signUp.creatingAccount': 'Création du compte...',
  'auth.signUp.button': 'Créer un compte',
  'auth.email': 'E-mail',
  'auth.emailPlaceholder': 'nom@domaine.com',
  'auth.password': 'Mot de passe',
  'auth.passwordPlaceholder': 'Entrez votre mot de passe',
  'auth.fullName': 'Nom complet',
  'auth.fullNamePlaceholder': 'Votre nom',
  'auth.confirmPassword': 'Confirmer le mot de passe',
  'auth.confirmPasswordPlaceholder': 'Confirmez votre mot de passe',
  'auth.createPasswordPlaceholder': 'Créez un mot de passe sécurisé',
  'auth.passwordHint': '8+ caractères, 1 chiffre, 1 majuscule',
  'auth.passwordsMatch': 'Les mots de passe correspondent',
  'auth.passwordsNoMatch': 'Les mots de passe ne correspondent pas',
  'auth.passwordStrength.weak': 'Faible',
  'auth.passwordStrength.fair': 'Moyen',
  'auth.passwordStrength.good': 'Bon',
  'auth.passwordStrength.strong': 'Fort',
  'auth.checkEmail': 'Vérifiez votre e-mail',
  'auth.backToSignIn': 'Retour à la connexion',
  'auth.didNotReceive': 'Vous n\'avez pas reçu l\'e-mail ? Vérifiez vos spams.',
  'auth.confirmEmail': 'Veuillez vérifier votre e-mail pour confirmer votre compte.',
  'auth.error.default': 'Impossible de se connecter. Veuillez réessayer.',
  'auth.error.invalidCredentials': 'E-mail ou mot de passe invalide. Veuillez réessayer.',
  'auth.error.tooManyAttempts': 'Trop de tentatives. Réessayez dans un instant.',
  'auth.error.emailNotConfirmed': 'E-mail non confirmé. Vérifiez votre boîte de réception et ouvrez le lien de confirmation.',
  'auth.error.emailExists': 'Cet e-mail est déjà enregistré. Essayez de vous connecter.',
  'auth.error.passwordTooShort': 'Le mot de passe doit comporter au moins 6 caractères.',
  'auth.error.passwordWeak': 'Le mot de passe est trop faible. Utilisez un mot de passe plus fort.',
  'auth.error.invalidEmail': 'Veuillez entrer une adresse e-mail valide.',
  'auth.error.networkError': 'Problème de connexion. Vérifiez votre connexion et réessayez.',
  'auth.error.signInFailed': 'Échec de la connexion',
  'auth.error.signUpFailed': 'Échec de la création du compte',
  'auth.error.passwordResetFailed': 'Échec de la réinitialisation du mot de passe',
  'auth.error.passwordUpdateFailed': 'Échec de la mise à jour du mot de passe',
  'auth.error.accountDeleted': 'Le compte a été supprimé',
  'auth.error.sessionExpired': 'La session a expiré',
  'auth.error.tooManyAttemptsIn': 'Trop de tentatives. Réessayez dans ',
  'auth.error.lockoutMessage': 'Trop de tentatives. Réessayez dans 30s.',
  'auth.validation.emailRequired': 'L\'e-mail est requis',
  'auth.validation.invalidEmail': 'Veuillez entrer une adresse e-mail valide',
  'auth.validation.passwordRequired': 'Le mot de passe est requis',
  'auth.validation.passwordMinLength': 'Le mot de passe doit comporter au moins 8 caractères',
  'auth.validation.passwordsNoMatch': 'Les mots de passe ne correspondent pas',
  'auth.validation.nameRequired': 'Le nom est requis',
  'auth.signOut.signingOut': 'Déconnexion...',
  'auth.signOut.goodbye': 'Au revoir',
  'auth.signOut.seeYouSoon': 'À bientôt !',
  'auth.signOut.clearingSession': 'Effacement de votre session...',
  'auth.signOut.signedOut': 'Vous avez été déconnecté avec succès',
  'auth.signOut.redirecting': 'Redirection vers la connexion...',
  'auth.signOut.failed': 'Échec de la déconnexion',
  'auth.errorBoundary.title': 'Une erreur est survenue',
  'auth.errorBoundary.multipleErrors': 'Plusieurs erreurs détectées. Veuillez réessayer dans une minute ou effacer les données de votre navigateur.',
  'auth.errorBoundary.unexpectedError': 'Une erreur inattendue est survenue. Effacement des données de session et retour à l\'écran de connexion.',
  'auth.errorBoundary.returnToSignIn': 'Retour à la connexion',
  'auth.callback.verifying': 'Vérification de votre e-mail...',
  'auth.callback.verified': 'E-mail vérifié !',
  'auth.callback.redirecting': 'Redirection vers l\'application...',
  'auth.callback.failed': 'Échec de la vérification',
  'auth.callback.failedDefault': 'Un problème est survenu. Veuillez réessayer.',
  'auth.callback.backToSignIn': 'Retour à la connexion',
  'auth.callback.loading': 'Chargement...',

  // ── Community ──────────────────────────────────────────────
  'community.title': 'Communautés',
  'community.create': 'Créer une communauté',
  'community.join': 'Rejoindre',
  'community.joinCode': 'Entrez le code d\'invitation',
  'community.joinCodePlaceholder': 'Code de 8 caractères',
  'community.joinSuccess': 'Communauté rejointe !',
  'community.joinError': 'Code invalide ou expiré',
  'community.name': 'Nom de la communauté',
  'community.description': 'Description',
  'community.maxMembers': 'Membres max',
  'community.createSuccess': 'Communauté créée !',
  'community.chat': 'Discussion',
  'community.members': 'Membres',
  'community.leaderboard': 'Classement',
  'community.settings': 'Paramètres',
  'community.sendMessage': 'Envoyer un message...',
  'community.noMessages': 'Pas encore de messages. Lancez la conversation !',
  'community.noCommunities': 'Pas encore de communautés',
  'community.noCommunitiesDesc': 'Créez ou rejoignez une communauté pour rivaliser avec vos amis',
  'community.role.owner': 'Propriétaire',
  'community.role.admin': 'Admin',
  'community.role.member': 'Membre',
  'community.leave': 'Quitter',
  'community.leaveConfirm': 'Êtes-vous sûr de vouloir quitter ?',
  'community.delete': 'Supprimer',
  'community.deleteConfirm': 'Tapez le nom pour confirmer',
  'community.inviteCode': 'Code d\'invitation',
  'community.inviteCodeCopied': 'Code copié !',
  'community.createInvite': 'Créer un code',
  'community.revokeInvite': 'Révoquer',
  'community.privacy': 'Confidentialité',
  'community.shareCalories': 'Partager les calories',
  'community.shareWeight': 'Partager le poids',
  'community.sharePRs': 'Partager les PRs',
  'community.shareWorkouts': 'Partager les séances',
  'community.shareStreak': 'Partager le streak',
  'community.weekly': 'Hebdomadaire',
  'community.monthly': 'Mensuel',
  'community.rank': 'Rang',
  'community.score': 'Score',
  'community.workoutScore': 'Entraînement',
  'community.nutritionScore': 'Nutrition',
  'community.progressScore': 'Régularité',
  'community.engagementScore': 'Engagement',
  'community.memberStats': 'Statistiques',
  'community.promoteToAdmin': 'Promouvoir admin',
  'community.demoteToMember': 'Rétrograder membre',
  'community.kickMember': 'Exclure',
  'community.copyInviteCode': 'Copier le code',
  'community.editMessage': 'Modifier',
  'community.deleteMessage': 'Supprimer',
  'community.reply': 'Répondre',
  'community.remark.nutrition': 'Conseil nutrition',
  'community.remark.workout': 'Conseil entraînement',
  'community.remark.encouragement': 'Encouragement',
  'community.remark.general': 'Général',
  'community.addRemark': 'Ajouter une remarque',
  'community.communityFull': 'Communauté pleine',
  'community.empty_title': 'Aucune communauté',
  'community.empty_desc': 'Créez ou rejoignez une communauté pour commencer.',
  'community.no_messages_title': 'Aucun message',
  'community.no_messages_desc': 'Soyez le premier à envoyer un message !',
  'community.message_placeholder': 'Écrire un message…',
  'community.no_leaderboard_title': 'Aucun classement',
  'community.no_leaderboard_desc': 'Les classements apparaîtront quand les membres suivront leurs progrès.',
  'community.create_title': 'Créer une communauté',
  'community.create_desc': 'Démarrez une nouvelle communauté pour votre groupe.',
  'community.join_title': 'Rejoindre une communauté',
  'community.join_desc': 'Entrez un code d\'invitation pour rejoindre.',

  // ── Community: extra FR ────────────────────────────────────
  'community.private': 'Privé',
  'community.open': 'Ouvert',
  'community.board': 'Classement',
  'community.createButton': 'Créer',
  'community.leaveButton': 'Quitter',
  'community.deleteButton': 'Supprimer la communauté',
  'community.cancel': 'Annuler',
  'community.you': 'Vous',
  'community.pts': 'pts',
  'community.fallbackName': 'Communauté',
  'community.membersCount': '{n} membres',
  'community.noMembers': 'Aucun membre',
  'community.noMembersDesc': 'Un problème est survenu — cette communauté n\'a pas de membres',
  'community.noGlobalRankings': 'Aucun classement global pour l\'instant',
  'community.globalRankings.title': 'Classement Global',
  'community.globalRankings.myCommunities': 'Mes Communautés',
  'community.time.justNow': 'à l\'instant',
  'community.time.minutesAgo': 'il y a {n}min',
  'community.time.hoursAgo': 'il y a {n}h',
  'community.time.daysAgo': 'il y a {n}j',
  'community.time.todayAt': 'Aujourd\'hui à {time}',
  'community.time.yesterdayAt': 'Hier à {time}',
  'community.time.at': ' à ',
  'community.time.todayComma': 'Aujourd\'hui, {time}',
  'community.time.yesterdayComma': 'Hier, {time}',
  'community.leaderboard.communityRanks': 'Rangs de Communauté',
  'community.leaderboard.ranksDesc': 'Le score est la moyenne d\'Entraînement, Nutrition, Régularité et Engagement.',
  'community.leaderboard.ranksFooter': '11 rangs · Le rang le plus élevé nécessite ~1 an de régularité',
  'community.leaderboard.communityScore': 'Score de la Communauté',
  'community.leaderboard.you': 'Vous',
  'community.leaderboard.pts': 'pts',
  'community.leaderboard.activitySignals': 'Signaux d\'Activité',
  'community.rankTier.transcend': 'Transcendance',
  'community.rankTier.legend': 'Légende',
  'community.rankTier.master': 'Maître',
  'community.rankTier.diamond': 'Diamant',
  'community.rankTier.platinum': 'Platine',
  'community.rankTier.gold': 'Or',
  'community.rankTier.silver': 'Argent',
  'community.rankTier.bronze': 'Bronze',
  'community.rankTier.steel': 'Acier',
  'community.rankTier.iron': 'Fer',
  'community.rankTier.starter': 'Débutant',
  'community.settings.communityInfo': 'Infos de la Communauté',
  'community.settings.avatar': 'Avatar',
  'community.settings.uploading': 'Téléchargement…',
  'community.settings.apply': 'Appliquer',
  'community.settings.change': 'Changer',
  'community.settings.avatarFormats': 'PNG, JPG, WebP ou GIF',
  'community.settings.saving': 'Enregistrement…',
  'community.settings.saveChanges': 'Enregistrer les modifications',
  'community.settings.inviteCodes': 'Codes d\'Invitation',
  'community.settings.newCode': 'Nouveau Code',
  'community.settings.noInviteCodes': 'Aucun code d\'invitation',
  'community.settings.uses': 'utilisations',
  'community.settings.expires': 'Exp :',
  'community.settings.inactive': 'Inactif',
  'community.settings.memberManagement': 'Gestion des Membres',
  'community.settings.demote': 'Rétrograder',
  'community.settings.transfer': 'Transférer',
  'community.settings.kick': 'Exclure',
  'community.settings.privacyControls': 'Contrôles de Confidentialité',
  'community.settings.privacyDesc': 'Choisissez les statistiques que vous partagez avec cette communauté',
  'community.settings.caloriesMacros': 'Calories & Macros',
  'community.settings.caloriesMacrosDesc': 'Partagez vos calories et macros',
  'community.settings.workouts': 'Entraînements',
  'community.settings.workoutsDesc': 'Partagez vos détails d\'entraînement',
  'community.settings.weight': 'Poids',
  'community.settings.weightDesc': 'Partagez votre poids et métriques corporelles',
  'community.settings.personalRecords': 'Records Personnels',
  'community.settings.prsDesc': 'Partagez vos PRs',
  'community.settings.streak': 'Série',
  'community.settings.streakDesc': 'Partagez votre série d\'entraînement',
  'community.settings.goals': 'Objectifs',
  'community.settings.goalsDesc': 'Partagez la progression de vos objectifs',
  'community.settings.level': 'Niveau',
  'community.settings.levelDesc': 'Partagez votre niveau de fitness',
  'community.settings.bodyMetrics': 'Métriques Corporelles',
  'community.settings.bodyMetricsDesc': 'Partagez vos mensurations',
  'community.settings.myPhotos': 'Mes Photos',
  'community.settings.myPhotosDesc': 'Partagez jusqu\'à 2 photos visibles par les autres membres',
  'community.settings.addPhoto': 'Ajouter une Photo',
  'community.settings.dangerZone': 'Zone Dangereuse',
  'community.settings.deleteCommunity': 'Supprimer la communauté',
  'community.settings.deleteWarning': 'Cette action est irréversible. Tous les messages, membres et données seront supprimés définitivement.',
  'community.settings.exp': 'Exp',
  'community.settings.personalRecordsDesc': 'Partagez vos PRs',
  'community.create.namePlaceholder': 'p. ex., Morning Warriors',
  'community.create.nameTaken': 'Ce nom est déjà pris',
  'community.create.nameAvailable': 'Ce nom est disponible',
  'community.create.descriptionPlaceholder': 'De quoi parle votre communauté ?',
  'community.create.avatarLabel': 'Avatar de la Communauté',
  'community.create.creating': 'Création…',
  'community.join.codeHint': 'Entrez le code à 8 caractères partagé par un admin',
  'community.leaveConfirmDesc': 'Êtes-vous sûr de vouloir quitter « {name} » ? Vous aurez besoin d\'un nouveau code pour revenir.',
  'community.deleteWarning': 'Cette action est irréversible. Tous les messages, membres et données seront supprimés définitivement.',
  'community.deleteConfirmPrompt': 'Tapez « {name} » pour confirmer :',
  'community.deleteConfirmPlaceholder': 'Tapez le nom de la communauté pour confirmer',
  'community.transferOwnership': 'Transférer la Propriété',
  'community.transferDesc': 'La propriété de « {name} » sera transférée à {target}. Vous serez rétrogradé membre. Cette action est irréversible.',
  'community.transferConfirmPrompt': 'Tapez {name} pour confirmer',
  'community.transferButton': 'Transférer la Propriété',
  'community.error.nameMinLength': 'Le nom doit contenir au moins 3 caractères',
  'community.error.nameMaxLength': 'Le nom ne doit pas dépasser 50 caractères',
  'community.error.descMaxLength': 'La description ne doit pas dépasser 500 caractères',
  'community.error.nameExists': 'Une communauté avec ce nom existe déjà',
  'community.error.createFailed': 'Échec de la création de la communauté',
  'community.error.inviteCodeLength': 'Le code d\'invitation doit contenir 8 caractères',
  'community.error.joinFailed': 'Échec de l\'adhésion',
  'community.error.invalidCode': 'Code d\'invitation invalide',
  'community.error.codeExpired': 'Ce code d\'invitation a expiré',
  'community.error.communityFull': 'Cette communauté est pleine',
  'community.error.ownerCannotLeave': 'Le propriétaire ne peut pas quitter. Transférez la propriété ou supprimez la communauté.',
  'community.error.promoteFailed': 'Échec de la promotion',
  'community.error.demoteFailed': 'Échec de la rétrogradation',
  'community.error.removeFailed': 'Échec de l\'exclusion du membre',
  'community.error.transferFailed': 'Échec du transfert de propriété',
  'community.error.settingsFailed': 'Échec de l\'enregistrement',
  'community.error.avatarUploadFailed': 'Échec du téléchargement de l\'avatar',
  'community.error.uploadFailed': 'Échec du téléchargement',
  'community.error.photoRemoveFailed': 'Échec de la suppression de la photo',
  'community.toast.codeCopied': 'Code copié dans le presse-papier',
  'community.toast.codeCreated': 'Nouveau code d\'invitation créé',
  'community.toast.codeRevoked': 'Code d\'invitation révoqué',
  'community.toast.promoted': 'Membre promu admin',
  'community.toast.demoted': 'Admin rétrogradé membre',
  'community.toast.memberRemoved': 'Membre exclu de la communauté',
  'community.toast.left': 'Vous avez quitté la communauté',
  'community.toast.deleted': 'Communauté supprimée',
  'community.toast.ownershipTransferred': 'Propriété transférée',
  'community.toast.settingsSaved': 'Paramètres enregistrés',
  'community.toast.avatarUpdated': 'Avatar mis à jour',
  'community.toast.photoUploaded': 'Photo téléchargée',
  'community.toast.uploadFailed': 'Échec du téléchargement',
  'community.toast.photoRemoved': 'Photo supprimée',
  'community.memberStats.joined': 'A rejoint',
  'community.memberStats.noStats': 'Aucune statistique disponible',
  'community.memberStats.todayNutrition': 'Nutrition du Jour',
  'community.memberStats.caloriesConsumed': 'calories consommées',
  'community.memberStats.protein': 'Protéines',
  'community.memberStats.carbs': 'Glucides',
  'community.memberStats.fat': 'Lipides',
  'community.memberStats.todayWorkouts': 'Entraînements du Jour',
  'community.memberStats.noWorkoutsToday': 'Aucun entraînement aujourd\'hui',
  'community.memberStats.workoutsCompleted': 'entraînements complétés',
  'community.memberStats.bodyWeight': 'Corps & Poids',
  'community.memberStats.notSet': 'Non défini',
  'community.memberStats.currentWeight': 'Poids actuel',
  'community.memberStats.targetWeight': 'Poids cible',
  'community.memberStats.height': 'Taille',
  'community.memberStats.fitnessGoal': 'Objectif fitness',
  'community.memberStats.activityLevel': 'Niveau d\'activité',
  'community.memberStats.fitnessLevel': 'Niveau de fitness',
  'community.memberStats.consistency': 'Régularité',
  'community.memberStats.weeklyConsistency': 'Régularité hebdomadaire',
  'community.memberStats.days': 'jours',
  'community.memberStats.streak': 'Série',
  'community.memberStats.strengthProgress': 'Progression Force',
  'community.memberStats.rank': 'Rang',
  'community.memberStats.volumeKg': 'Volume (kg)',
  'community.memberStats.sets': 'Séries',
  'community.memberStats.exercises': 'Exercices',
  'community.memberStats.personalRecords': 'Records Personnels',
  'community.memberStats.recentExercises': 'Exercices Récents',
  'community.memberStats.last7Days': '7 derniers jours',
  'community.memberStats.photos': 'Photos',
  'community.memberStats.noPhotos': 'Aucune photo',
  'community.memberStats.noPhotosDesc': 'Les photos peuvent être ajoutées depuis les paramètres',
  'community.lightbox.close': 'Fermer',
  'community.lightbox.previous': 'Précédent',
  'community.lightbox.next': 'Suivant',
  'community.unknownUser': 'Inconnu',
  'community.alt.newAvatar': 'Nouvel avatar',
  'community.alt.communityPhoto': 'Photo de communauté',
  'community.alt.avatarPreview': 'Aperçu de l\'avatar',
  'community.alt.photo': 'Photo',
  'community.aria.rankInfo': 'Info rang',
  'community.placeholder.inviteCode': 'XXXXXXXX',
  'community.units.days': 'jours',
  'community.units.best': 'Meilleur',
  'community.units.sets': 'séries',
  'community.units.reps': 'rép.',
};

// ════════════════════════════════════════════════════════════════
// Arabic (falls back to French for non-community keys, English for missing)
// ════════════════════════════════════════════════════════════════
const ar: Record<TranslationKey, string> = {
  ...fr,
  'nav.community': 'المجتمع',
  'community.title': 'المجتمعات',
  'community.create': 'إنشاء مجتمع',
  'community.join': 'انضمام',
  'community.joinCode': 'أدخل رمز الدعوة',
  'community.joinCodePlaceholder': 'رمز من 8 أحرف',
  'community.joinSuccess': 'تم الانضمام!',
  'community.joinError': 'رمز غير صالح أو منتهي',
  'community.name': 'اسم المجتمع',
  'community.description': 'الوصف',
  'community.maxMembers': 'الحد الأقصى للأعضاء',
  'community.createSuccess': 'تم إنشاء المجتمع!',
  'community.chat': 'الدردشة',
  'community.members': 'الأعضاء',
  'community.leaderboard': 'لوحة المتصدرين',
  'community.settings': 'الإعدادات',
  'community.sendMessage': 'أرسل رسالة...',
  'community.noMessages': 'لا رسائل بعد. ابدأ المحادثة!',
  'community.noCommunities': 'لا مجتمعات بعد',
  'community.noCommunitiesDesc': 'أنشئ أو انضم لمجتمع للتنافس مع الأصدقاء',
  'community.role.owner': 'المالك',
  'community.role.admin': 'المشرف',
  'community.role.member': 'عضو',
  'community.leave': 'مغادرة',
  'community.leaveConfirm': 'هل أنت متأكد من المغادرة؟',
  'community.delete': 'حذف',
  'community.deleteConfirm': 'اكتب اسم المجتمع للتأكيد',
  'community.inviteCode': 'رمز الدعوة',
  'community.inviteCodeCopied': 'تم نسخ الرمز!',
  'community.createInvite': 'إنشاء رمز',
  'community.revokeInvite': 'إلغاء',
  'community.privacy': 'الخصوصية',
  'community.shareCalories': 'مشاركة السعرات',
  'community.shareWeight': 'مشاركة الوزن',
  'community.sharePRs': 'مشاركة الأرقام القياسية',
  'community.shareWorkouts': 'مشاركة التمارين',
  'community.shareStreak': 'مشاركة التتابع',
  'community.weekly': 'أسبوعي',
  'community.monthly': 'شهري',
  'community.rank': 'الترتيب',
  'community.score': 'النتيجة',
  'community.workoutScore': 'التمارين',
  'community.nutritionScore': 'التغذية',
  'community.progressScore': 'الاستمرارية',
  'community.engagementScore': 'التفاعل',
  'community.memberStats': 'الإحصائيات',
  'community.promoteToAdmin': 'ترقية لمشرف',
  'community.demoteToMember': 'تنزيل لعضو',
  'community.kickMember': 'طرد',
  'community.copyInviteCode': 'نسخ الرمز',
  'community.editMessage': 'تعديل',
  'community.deleteMessage': 'حذف',
  'community.reply': 'رد',
  'community.remark.nutrition': 'نصيحة تغذية',
  'community.remark.workout': 'نصيحة تمارين',
  'community.remark.encouragement': 'تشجيع',
  'community.remark.general': 'عام',
  'community.addRemark': 'إضافة ملاحظة',
  'community.communityFull': 'المجتمع ممتلئ',
  'community.empty_title': 'لا توجد مجتمعات بعد',
  'community.empty_desc': 'أنشئ أو انضم إلى مجتمع للبدء.',
  'community.no_messages_title': 'لا توجد رسائل',
  'community.no_messages_desc': 'كن أول من يرسل رسالة!',
  'community.message_placeholder': 'اكتب رسالة…',
  'community.no_leaderboard_title': 'لا يوجد ترتيب',
  'community.no_leaderboard_desc': 'ستظهر الترتيبات عندما يبدأ الأعضاء بالتتبع.',
  'community.create_title': 'إنشاء مجتمع',
  'community.create_desc': 'ابدأ مجتمعًا جديدًا لمجموعتك.',
  'community.join_title': 'الانضمام إلى مجتمع',
  'community.join_desc': 'أدخل رمز الدعوة للانضمام.',
};

// ════════════════════════════════════════════════════════════════
// Translation map + lookup
// ════════════════════════════════════════════════════════════════
export const TRANSLATIONS: Record<Locale, Record<TranslationKey, string>> = { en, fr, ar };

/**
 * Resolve a translation key for a given locale.
 * Falls back to English if the key is missing in the requested locale.
 */
export function resolveTranslation(key: TranslationKey, locale: Locale): string {
  return TRANSLATIONS[locale]?.[key] ?? TRANSLATIONS['en'][key] ?? key;
}

/** RTL locales (none for en/fr) */
export const RTL_LOCALES: ReadonlySet<Locale> = new Set(['ar']);

/** Check if a locale is RTL */
export function isRTL(locale: Locale): boolean {
  return RTL_LOCALES.has(locale);
}

/** Get the BCP-47 language tag for a locale (used in html lang attribute and Intl APIs) */
export const LOCALE_BCP47: Record<Locale, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  ar: 'ar-TN',
};
