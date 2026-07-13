import axiosClient from './axiosClient'

export const quranApi = {
  getSurahs: () => axiosClient.get('/quran/surahs'),

  getSurahDetail: (surahId) => axiosClient.get(`/quran/surahs/${surahId}`),

  getAyats: (surahId, ayatStart, ayatEnd) => {
    const params = {}
    if (ayatStart) params.ayat_start = ayatStart
    if (ayatEnd) params.ayat_end = ayatEnd
    return axiosClient.get(`/quran/surahs/${surahId}/ayats`, { params })
  },
}
