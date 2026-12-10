import { TRIP_TAGS } from '../../travellers/index.js'
export const MOCK_TRAVELLERS = {
	SAMPLE_TRAVELLER_ONE: {
		id: 'user1',
		firstName: 'John',
		lastName: 'Doe',
		title: 'A week in the city',
		tripDescription: 'Test description',
		tripStart: '2025-03-12',
		tripEnd: '2025-03-19',
		cities: ['City1'],
		files: [],
		registered: '2023-01-01',
	},
	SAMPLE_TRAVELLER_TWO: {
		id: 'user2',
		firstName: 'Jane',
		lastName: 'Smith',
		title: 'Five days away',
		tripDescription: 'Another test description',
		// An older traveller, registered before trip dates, with only a length
		daysInCity: 5,
		cities: ['City2'],
		files: [],
		registered: '2023-01-01',
	},
	SAMPLE_TRAVELLERS: [
		{ id: 1, name: 'Test Traveller' },
		{ id: 2, name: 'Another Traveller' },
	],
	TEST_TRAVELLER: {
		id: '1',
		name: 'Test Traveller',
	},
	NEW_TRAVELLER: {
		firstName: 'John',
		lastName: 'Doe',
		title: 'Four days in Tokyo',
		tripDescription: 'Traveller description',
		tripStart: '2025-03-12',
		tripEnd: '2025-03-16',
		cities: ['tokyo'],
		files: [],
	},
	TEST_NAME: 'Test Name',
}

export const MOCK_CITIES = Object.freeze({
	TOKYO: Object.freeze({
		id: 'R1543125',
		city: 'Tokyo',
		region: '',
		country: 'Japan',
	}),
	PRAGUE: Object.freeze({
		id: 'R435514',
		city: 'Prague',
		region: '',
		country: 'Czechia',
	}),
})

// The options a city select gets for a trip to Prague and Tokyo
export const MOCK_CITY_OPTIONS = Object.freeze([
	Object.freeze({ value: MOCK_CITIES.PRAGUE.id, label: 'Prague, Czechia' }),
	Object.freeze({ value: MOCK_CITIES.TOKYO.id, label: 'Tokyo, Japan' }),
])

export const MOCK_PHOTON_TOKYO_RESPONSE = Object.freeze({
	features: [
		{
			properties: {
				osm_type: 'R',
				osm_id: 1543125,
				name: 'Tokyo',
				country: 'Japan',
			},
		},
	],
})

// The seeded first traveller's trip tags, for the filter and display tests
export const MOCK_TRIP_TAGS = Object.freeze({
	whoWith: TRIP_TAGS.COUPLE.id,
	tripKinds: [TRIP_TAGS.ROAD_TRIP.id, TRIP_TAGS.HIKING.id],
	budget: TRIP_TAGS.MID_RANGE.id,
})

// The second seeded traveller went solo, so ticking Solo rules out the first traveller's other cities
export const MOCK_TRIP_TAGS_SOLO = Object.freeze({
	whoWith: TRIP_TAGS.SOLO.id,
})

// A traveller from Spain who speaks Spanish and English, in pick order
export const MOCK_TRAVELLER_PROFILE = Object.freeze({
	homeCountry: 'ES',
	languages: ['es', 'en'],
})
