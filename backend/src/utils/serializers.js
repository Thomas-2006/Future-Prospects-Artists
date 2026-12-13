// Respuestas públicas: nunca se expone passwordHash ni campos internos
function toPublicUser(user, profileId) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    consentAcceptedAt: user.consentAcceptedAt,
    createdAt: user.createdAt,
    ...(profileId ? { profileId: String(profileId) } : {}),
  };
}

function toPublicProfile(profile) {
  const links = profile.socialLinks || {};
  return {
    id: String(profile._id),
    displayName: profile.displayName,
    bio: profile.bio || '',
    specialties: profile.specialties || [],
    city: profile.city || '',
    country: profile.country || '',
    avatarUrl: profile.avatarUrl || '',
    bannerUrl: profile.bannerUrl || '',
    portfolioUrl: profile.portfolioUrl || '',
    socialLinks: {
      instagram: links.instagram || '',
      behance: links.behance || '',
      tiktok: links.tiktok || '',
      website: links.website || '',
    },
    acceptsCommissions: profile.acceptsCommissions !== false,
    ratingAvg: profile.ratingAvg || 0,
    ratingCount: profile.ratingCount || 0,
    updatedAt: profile.updatedAt,
  };
}

module.exports = { toPublicUser, toPublicProfile };
