// desktop-src/sdk.js
import * as sdk from "@hermes/plugin-sdk";

// desktop-src/plugin.jsx
import { useEffect as useEffect7 } from "react";

// desktop-src/pointer.js
var POINTER_MODES = [
  { id: "lens", label: "Lens", index: 0, note: "the scene bends around the pointer like glass" },
  { id: "ripples", label: "Ripples", index: 1, note: "a wake follows the pointer and clicks send out rings" },
  { id: "well", label: "Gravity well", index: 2, note: "the scene is drawn in and swirls toward the pointer" },
  { id: "repel", label: "Repel", index: 3, note: "the pointer pushes the scene aside and clicks send out a shock" },
  { id: "wind", label: "Wind", index: 4, note: "moving the pointer blows the scene along" }
];
var POINTER_CHOICES = [
  { id: "auto", label: "Auto" },
  ...POINTER_MODES.map(({ id, label }) => ({ id, label })),
  { id: "off", label: "Off" }
];
var AUTO = {
  blackhole: "well",
  moonsea: "ripples",
  aurora: "ripples",
  tides: "ripples",
  sakura: "repel",
  embers: "repel",
  rain: "repel",
  starfield: "repel",
  wings: "wind",
  temple: "wind",
  clouds: "wind",
  dunes: "wind",
  streaks: "wind"
};
function autoMode(engine2) {
  return AUTO[engine2] || "lens";
}
function pointerChoice(settings) {
  if (!settings || settings.pointer === false || settings.pointerMode === "off") return "off";
  return POINTER_CHOICES.some((c) => c.id === settings.pointerMode) ? settings.pointerMode : "auto";
}
function modeIndex(settings, engine2) {
  const choice = pointerChoice(settings);
  if (choice === "off") return -1;
  const id = choice === "auto" ? autoMode(engine2) : choice;
  const mode = POINTER_MODES.find((m) => m.id === id) || POINTER_MODES[0];
  return mode.index;
}
var CLICK_SLOTS = 4;
var CLICK_LIFE = 2.4;

// desktop-src/earth.generated.js
var EARTH_SIZE = [1024, 512];
var EARTH_LAND = "/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wCZFv8A/wBUAP8AgwcCBwIWDgH/AP8ASQD/AB4IAggBEQMEAQI+N/8A/wBCAP8ADwEHOx4EBwYCP/8A/wBBAP8ABgEGCQEDAjUJDwEEBAoGKh0B/wD/ADkA/DcBEgECCQcCYAIHDgnKAv8AWgD/AAMiARoDBQsMAWMEGcEGAQH/AFkA8gkGAQgCAw8CIggBAXMCGcECBgQEBAgDUAntAO8CAgsHAwIIAwUEHwiPrgUCAQIHCwQHCFcO6gDuFAIDDSQJkWIBAwMFAgMBPwYLAgcDAQRdEesA4wQGGwILAh8SfwQDYAEGGEEEFgJZBQUJAgPlAPIWAQIDCwMUF4JWBQQDAgYFEo4CMBPjANQHHhUCGB6EVQIBCgIHDATHDgcBAQLbANYBAQQBBBMRAQMLAgERFItaAQEYFgHCCAMK1wDCBxELBAUMDAIjCJFbAQMGAgMBCQQD3g/UANsBAwYFBwoEAwIDAwEDAhkIkgYBYgoFB9kKCQHRALkEAQcYAgMEBgIZAgQHAQ0TjQICYQgBBAkI/wC8ALQBCQgNAhoHBwMGBgIBBA8YAgeDYgwHBAID4AnTAKwJIAIxEwECGJZeB+EBDgnWAKkNBAMxCAkBASEVAQGLBgJhA40HWxLPAKYIAgMFAwwEDAQGBQEDBQ0HBwEFAQUEBhuHCAHuClYHAR7BAKMFAQIKCwkDCwUCBAEIDQYhAR0EEnTnEUwBAQQGBAElAQFGAwYBHwFNAKcBBQMEDwYLCQ0JAQYIDwIBBT9w3xFPOQEDQwgCCWYAsiEEAQoIAgECBgQSARI8b9sMOAITRj4CAw4CBgQBAgNaALYBAQIJBwEHBAILBgQJBCI/ZgEBBwTRDkslAQoBGUUQAgEIC1MAuwotBAUHAg8BCEJmAQPXC0oCAScBBwMVTQF0AJ4LtmIBB9QKTgIBIwUBARcEBb4AnhYzAwgHAQNkYNsIUykBFQMBAgFFAQwCbwCfGBkGCwsEDggIBQUCBAICP1oBCtMLRA4COwcJBAUTBSwHaQCeGAMCEgEEBAsBAQcGDAcIAwsBDD1RAQIBBQMB2gMCASYFGQ8BOQYdDg4mBWgAnhMCCQICBQIFBwEBBwMDCQEBAwsHCAMBAQwBCz1UAgfXCCUBDQEMAgRHARQBFQECAhGSAJwRAwoBCAMEAwcJEQMFCwkDDgYGPVYBBtUIJgsGAgUCCIkiAgEIZACbEAUbAggMDAQECwoFCwIDAQIBCDdaAwLUCSYLBwEGBgeCAQMcDgIMWACcDgQeAwcNCgQCDQsBITVe0gwlCwQEAgQCCQWCAQEdEQILVQAABJwJBycOBAYHCg0CHAEDAQQuBQEBAkgECdMMIgwDBwMSAoEJAwYDAgIBAgMdVQAABzoEXAIPJRcKDgYDJjIBAQEBTAMI1AECBx4QAwkFCwOEBjlNAwA6AQIHAQQBBWEoFQsKLwEFN0IBBwMHJAFeBAIBAgMBAUULGxEEFwEBAoYCPAESAwE3ADgYAwEBAzsCKxwSDAoaAhUBCCgHAj8CAgMBBwZ/AQEEAQMBAwEGaBAEGQLZOQAyLzIEBgEWLA4LEhUDFgECAgIkBQJHAQp5AQEBAQECCgEOUQMVCQEFBPU5ADE8HAQCAgEGBAIEBA0jAQYBAQEBCAIEChQECAEBAQEBBxwjCAIBAk13AQMbAwECA0wDAQIPEQIoAc0XBAMRCgAwRQoEAgMBAQIOAgIDCQsmAQIKBQMBBQgPCA8BAholBQRMdgICBAEkLAMfDAoMBCwByAEDARMGFwQALkoGCAEpDRIGCQcKBQoDAwsJBwEIFzBJdAEDAQEdAg0BCCIFHw4HDAzxARYEGQEAAAMkhAEOAw0FBQkCAwEGBwYJAgUHDA0BBRIxRnQEAQECOisDCwUDEwUMBAcCIwL+AAAGIIUBEA8GAQIWAggLAQYGCRkTJzwBCXsEAgEBPBAGDwIBAwQNARgBDgMIAiACAQP8AAAKII4VDQ0IARUEAQELDwUBAwITJT2HRgwHCTwBBQUHAf8AJAAADSCdAx0BAwIVBQ4MBggXHgUDM4gHAUMIBAlFBQgC/wAjAAAPH2oBMwIaAQUDFgIQDAQJFgMBGzqITAgDCEYE/wAvAAAPAgMBAR5kARECIAMfAQEBHQIHGgQCFQMBFzmINAIXCQQGRAb/AC8AAA4CCRsCAW4FaxoGBQcBDQIBFjaINQECBBIKRwEBAQIF/wAyAAACARkMBghnFFoEAQEBAQEZCQQFBAsZLgEEAQEkARACAgFPAgEqAQ0JCQUFAk4B/wA0AAABAhgKfwxMAwEBCgMBAgEbEQgIGzAkBgMCAQ1NDwEqAQUR/wCNAAACAgQBDAEDCYEFAQJXAgUCAyERBwUeJQcBJAgBFUocCRMBBw7/AJAAAAELChB8BAMBBAIOAQEBRwMGEwQBCwEMBwQfJDEZShoLGhD/AI8ADQcTDgF5ARABRwMJDhEEDichLx1GHQscBQQH/wCDAQIBBgEAEQUTAgQBAQED0QQNCwcBAgEBARcmAQEDARw0FUgeCAcBDQEIBv8AiAEIBwA2lQEjBA0BBAYNGBYnAgEbNxFKDgEQBwoBAQEXBf8AkQQAN5cBKQEBAQUICgQGFxUlIDgKTAQBDAEOBhYC/wCkBAAXBhUBAXsCMAEbDwQRAgIBDgkDBwEBJR0+A0wEARoJHwECA9MCwgQAHQEOAwGtAx43CgQEKBkBAYwfCAsCAQEBAewBAQEBAb8CACuYAgQBFgEHAg8ZBR8BAwcFASoYigMBHAkQAQIBBAENAtgBugEHAQAqjgIIAzMZBAgBBAUHAQ0HLheLHgsOAQQBAwIQAdYBkwQiBgICACmQBAIENCUCBA8QAy8BARNjAiISARALBwEEAQcBEATSAQICkwMfDgAojwg3JgIFEEEThyQLBgEEAQMBBAMDAQoE/wBaCQgCHREAKI4HOC4RQRKHIwwHAQMBBgMEBQoDBgH/AFAJBQcZFAAqJwUEAQICVgc4LhZABAEKhyMMGQcIAf8AVwwCBxkWACoEASACCQhFAS8BGzAXQwmJIgwaB/8AXhQYGQAmAwMBAgIBFwEEAwkBAQEBBlQBIwIVMBcNATcGdgISAgEjCgoJBgUNAv8ATRUKAgIIAhsAJQQEBAIIAhECBwUBEQUBfjIVDgI5AQEBigEBJR0CAQIC/wBeFAYEASoANAgBCAMDBwMefzEXDATFIwECFAEGIAH/ADgECxIHMAAzFwYBJFIGBwEdMBkKB6wBFgEBDQEGAwQCBg//AFQJAREIDgkwADQDAgMBBAEKLAICAQEBAUUBLS4YAgIIB6oBGQsFAwUKDgECCgIdAf8AKBoCFgkDAiwAOwEEBQEELwQBQwEYARwqHQQKpgEBAxkJBwQCAwIFDwMBCgIcA/8AJTMJMgBBCAMDLgECAQJWAh0sGwENnwIDBR0ECgcBBxYSARQB/wAjMwozAEADAQIEAQEBLwQBAQJZAhktK5wBAwUsBwEGBgEP/wBMMA0BAjAAPwUEAgECAQEuAQMCAUwCCQMbLSkBAZwCAQshAgQNBQEJAwT/AEkyETAAPQYFAQEBAQEyAwNXAgkCEAIEJyufCh8FBQwOBQP/AEczETEAOwVAAQEBAQIBQwERAQgBHiIoAQKeCh8BAQMHDAz/AE8yEzEAOQRDAQEBA0UBDgErFwIHKp4CAQYgCAUKDv8ATjITAQEwADcGRwIBAQEZAWQWAQgGAiWcCCAGBQgS5QJkNBICATAAMwZLAwEBAQEBQQEDATkaL5oBAQEBCRwFAwIBAgEDFOkBEQJMNhE0ADEDUgIBAgEVAU0BHRYxngodAgEDAQMCARZQBKcBSzcSNAAuAQEBBwEBAUoBAQIBSwFACw4CJQEBkAIBBAMKHQIGARgBAU8CTwFZAkkEAQECMhIzACsEXlABFQIhBz+LBgEBBwccBAMBEAQFUAFRAUgBDwNKORIQASIAjUYBQggrARGNCAMBAgkaBgQCCQkB7QEPAk4FATANOAAlAV8EA1gBAwEJASMJBwESAQEBCgICAQ0BBIYLCgcaBwEGAmIBmQEOA04BAgMEBwEkDDkAJQFgAwUCAlQELAkFAwEBAgEQAQkBDQMFAgKECgkJFAMBcwGaAQsDUQIBAQYFAiULOQAgAmUBBgEBAQFQAwEFKwkGATuECgQBAQwPvwJgBF0BBCULOQAfAWgBCAEBTgMDBBcBEwICBhYCKYQKBA0BAwkBAdMBTQRdAwQkBygCEwCJAQlRAQMELAgyAQ2FCQYRCAEC/wAfA2EBBSUGPQAQAXkBCAEBTgEFAywJQYELBhEH/wAiAWQBBCYGPQAFAQMBik8BBwItBkCCAgEDCRMH/wAgBGQBBCYFPgCVVgEvAwEBGwEBASACAYMCDwIBCQkBAf8AHgFnAwQlAz0BAgCVWAEIAQQBAgEwAgsCGwUDkxAE/wAWAnEFAyYBQQCTAgNPAQQCQAENARsGA5IJAQIBAQT/ABkBcgQFIwFDAJQFA0wBAwFpBwOSBA7AAUIChwQFIgFEAJZtAj0aA5IBEv8ABAGIBAVnAJcHAmMCPAgEDgMBAqD/AJAEBmYAmQUDYwE8CgQLCQEDlAIDXAL/ADMEBmYAmgYDTgNJBQcRDZX/AA4BRAI/BQNpAJ0EAVQBDQYTAgsCBgEIBAoQAgELjQQE/wBSAUEFAgUBZACdAQIBA14JBgEoAgwRD4z/ABMBhwYCagCdFwEGATUBDwstAgkEAQ4QAQGK/wAUAYYHAmoAngQBWxA6DwIDBAEBAQICAo4jAf8AcggCagCfAwFZCAEKKAEPHAEDA48BAf8AkQkDaQCgWwIBBAIMGAENARACAQkBDQIDAQECkHAFIQMCAvMKA2kAoGcDBAE5CgKnXQUJBSMJFAIBASUHAQIBAqkJAgIBaAChVAEaAQEBCQIrAgEBAQQDqBQBRQMJCh8LEgEDASUCEwGgCwFrAJ9DASUBAQkEAxUBGwYBAgGnWgkDCh4NEAEpAhUBnyIBVQCfaQYDBgEDLAELqyUELQkHBxwPOwK0eQCfaAUHBQEDEAEWBQEBB6wmBC0LKAsUASsBpAMLDAEBAg8CWgCfQgEkBQEBBgkTAREFCK8mBygBAQwEBhwLFQHRAQsPAw0BXACfaAQIBQYBEAEPBQWzJwcoDgELGQr0EARpAJ9lAQIDCAYLAQECFQgEtBwECAYoHRgK8REGZwCfaAMHAgIDBwgRDQK1GQgICCQfFwrwEQsEAV4AnmgECwMFCRKwCwEDBBACBgsJCSAiFQvuEgtjAJ5JAR4FCgEJARevIxUJCh4lEwzjAgYSDWMAnmgFEQMYryMRAQQJCxwnEg7fGQtnAJ5oBAoCAQcYsSIPAwYIDBonEw1DBJcaAQYDaACfCgFdAwkBAQYcsCIQAgcJCxoTARMTCwICCQJTAXocA28An2gBCwUgryERAggKCxgMCw8VCgEECQHNHQJwAJ8gAnK0Hx8KCBsHDgEBDBcP1iABbgCfIQJsAgO0HBYCDQkGEAEGBRoBHhC+ARYeAXAAnpG4GxUFDgkEDQgBBTsJwgQUHgRuAJ6QuRoXAw8GAwEDCQICCDUBCwnBBBMgBW0AoI26GQgBDwQRAgoIBgECQwkBAbwGBwEKIgZsAKCNuRkJAg4DEgMICQlCC7wGBAcHIwZsAKAKAXsBAwEBuRoZAxMDCQcJAQFADbYBAggBCgUkBmwAoIYBA7sbLgEMBgEBChEBLA62CgEKCCIFbQCihAEEhAE3GC4CDQkGLgIQDrYVCSAGbQCihAICvRcnAQQEDAECAwICAQEGNAEKDrcTCxsBAwRvAKSDkAEvFyUIEQYLPg66BAEQBxwGbwCkg8AVKgUTAwEBAgEHNAEMC7kDBwwIFgEDB28ApB8BY78BAQIDDhkBBAQLAxIEBgIFQQuCAT8NBxgJbwCmgsYGAgERBwEPCwEWAQwBAgYDCAEDASoFhgI7DgkVC3AApWABIsYDERw1BAUFBfERCBQMcACmgNoeCgEmARbwEgkSDXAAp4HHAg0hR+8TCBABAg1wAKh+yQMFAQQjJAUWAwXuFAgJCgEJAQFxAKl8AQHHMScCFAUFrgE+FAYLEgEBdACpXwEbyjBI5wEGEwIBAgoHBAN8AK12yjBI8R4EAQEDAQEGewCqAQRmAQzKMUgWAdohAQIFAQN9ALFuyzRH8hsDAQECBQMCfQCyBAFoyThE7AIFGgYCAoUAsmvKPAIBFwMk7wEEGwQCAYYAs2nKQxEIIfYaBIkAs2fMRg0KIPYaA4oAtAUBX8xHDQ4bmgJaAQIXBIoAtAUEXMtJDBMMAwfsAQobAooAtQQFWsxNCBYGBgIBAZcBXgEEpgC2BARazFAFTAJgARkCVqcAtgQFRgESzVADUwHMHAGLALcDBUABAQwDAQjLpwTLAQGkALcEBTIBAgMCAQYMAQQHy3gBLQW7ARClALkDAQECMgsDAQERBsqmB8ulAK8BCgMDMSQFvwEIewErCHEBV6YAuwMELSYGsgEKAQd9AQQBJwfJpgC8AwQrJwW2AQ5/AQMBJwjGAQGmALsEBSgoB7gBB4QBAgInB8aoALoGBSYqB76FBiYKwqkAugcFJSoHvoYGJgrBqQC8BgUeAQUsAgIBvoYGKAoGAQECtKoAvwQGIisGBAEDAbSIBicNAQazqwDAAwYjKwW7igcnFLEXAZQAwQIGIywEu4sGJwICDAEDsawAwQMHIC4Duo0GJgECDAIIrasAwQQHHi8BvI0HKQoDDgEPlAcBpgDBBAgdNwKzjgYoCgUekwYDCQGbAMMCCRw4AbKPBycJBh6QCAOmAMQDCBs4AbGRBycCAwEJHo8HBKYAxQMIGumKAQcIOB2MCASmAMcCCBnoiwEHCTkcPgFKCgOnAMcBChgqB7eLAQcJOhwEATgBSQsDpwDTFycEAge0lQg6HzkBQQEDDwKoANMXJgMECbGXBzsaPgM+FAGoADgBAQGZFiUCCgeumQY7GwgBLAEEAQEEPBYBqAA+AZUWKgEJB6uIARAGOh0IASoDAQgwAQjCANUWFQkYBqmaBTkfBgIoDywGA8UAQQOQFxQKGAimmwY3IQMEKA8pCQHHANUXEwkcB6aZBzQBAicoECgJAsYA1AYCERIIHQmlmAgzKicTJtEARAONGhAJHAEMAgIBAQGamQkxKyYTAQEjCgXEAEQEjRkQCSoImJkKMCsjGCMJBcUARQGQGQ4KKgmYmAsvKyIZIwgGxQDYGAwJAQEpAQELlZkKLS0iGQEBIQgFxgDZGQYDAQkdAggIAQgEA46aCisuIRwhCQMeAgIBpADcKR0FDQILBI2cCCsvHh8iKAWkAN8mLwESAYqcCScyHSAiJwWlAOAlzZ0JJTMcISMnBaQA4iNLAWcBGZ0KJDMaIyQmBaQA5SDMnggBAR46GSIHAh0kBqQA6BxNAX+fChs8FgEBIwUEHiMGpADqBwQOTQGAnwoaPRYlBAYeIQWmAPYbwJ8CAQcaPhIyHyAFpgD3HD4BagETogcZQBIyIB8EpwD5GqcBFKQHFUQRMiAfBaYA+Ro/AXymBRJHETMfIAEBAqYA+xi9pgUQSRAzICADAgKiAP8UPwF9pwQNTBAzICECAQEBAQEBAQGeAP8AAhG/pwMLThA0HyUBAQKgAP8ABgEBC0QBeVkBTwIGVA8kAQ4GAggBDyACBgGgAP8ACAu+qwEEVQ81AwMYIQIGAZ8A/wAJCr6rHQM6DzUDBhUhAQMBBQKcAP8ACgkhAwIBFwGBlwIQWw02AwgTHgEIAQEBAQObAP8ACwICBCADAwGblgEPFgJFDCQBEQMJEh4BBQEHApsA/wAMAQIEHgMFBJinEgRGDCQBEQIKESUDBQKbAP8ADQIBAxsHAgiXpwoLRws2AgoBAQ4mAwQCnAD/AA0GGAoBCQ8BAwKDpwQQRws1AwwMIAEHAgEBAQECAZwA/wANBxYLAQ8FBQMBhbpHCzUCDwcjAQkCAQECAZwA/wANAgEFFQoCGYq5SAg2AQEBEQMkAQoDAQEDAZoA/wAQBhQKAxyHuEgIAwEzAhAFIgEKAgICngD/ABIFBgUHDAIdh7ZJCAMCMgIQAyMBDAIGAZoA/wATBAEBAgQBBAQsh7ZKBQQDMgQOAiICFAOZAP8AEwsEAwEtAgGFtUsEBQQwBQ4BNAEDBJkA/wAXBQQBAQQBMYS0TAMFBTEEQQIBB5gA/wAZBAU3g7NVBTIDPwyYAP8AGAECAgY3ggEBsFYGMQQ9AQECAgeYAP8AIziEr1YGMgMvAQ0BBQQBApgA/wAkNoatVwYzBSwBEwSbAP8AJTiFq1cFNQUpBAwBBQSbAP8AJTmFIgleAR9ZAzYGJwUTA5sA/wAlOQEIfh8LfZIHJgcTAZsA/wAlRXwaEHuFAg0HIwquAP8AJUd7CgcFE3uFBwgIIwqtAP8AJT8BCHwFI3mHBwcIIAqwAP8AJUl9ASYCAQEETQEhiQYHCB4NFwGXAP8AJUqsAQFKASCLBgcHDQEQChoBlwD/ACVLrEsBH40GBgcdDLEA/wAlS6kBA0oBHo8HBQYcDbEA/wAkTK1LARyRBwQGGg+xAP8AI02tZ44BBAcEBhYSsQD/ACFQrGaUCAQGFBQdAZIA/wAiUKs8ASeYCQMEDwEEExwBlAD/ACBTqTwBBgEgmgoDAw0FARQTAQcBlAD/ACFSqWOXAQMKExwGAQkCBgIBAZIA/wAeVKphmQEECwQBDBwFBgECAQIJAZMA/wAdVAEBqWCfCxEZBg0JA5IA/wAdUwEDnwEJQwIZoQwPGAcBFQGUAPwBH1IBAwIBpjkBBgYBARajCgMBDBgdAQcCiwD/ABxSAwakOQEHBhikCREXHAEIAQQDhQD8AgMBGVMCBgEEnhoBJgcXpQoQFwYCBQQUAQEIBQF9AP8AG1IBAgEFAQicQQUXogEECw4BARMIAwIEAQEVCoIA/wAbUQEHAgubPwYWowEECwQBCxIICQICCgILBwkCdwD/ABtWARCaNwEHAwEBFqoKAgMLEggGCQINAgQHCAV1AP8AG1kBDpk3AQgFFKsLAwELEwcHIwEGCRcBWwD/ABwBAWQCBJU+AQIBFakBAxACAgUSBwkfBAUPGQFUAP8AHnKOVasBAwwFAgcBAgMBCAgEAgQQBwYHAhIaAVEA/wAddY1UrwwRAQEBAgEBBgcEAgQKBAMBAQEBAwYGARYZAU8A/wAbeI1SsgoZAwEBCQMBBAsCCgEGAgEcGAFOAP8AGnqNMwEdsgoZAQ0CBAMBARsBBB0WAU0A/wAaWQEhjTIBHLQJJwIEAyMdEgIBAkwA/wAaWgEijDEBHLYHJwIEAQECJhoRAk8A/wAagYgxAhq4BicCBgIpGA8CUAD/ABuChzACGrkFJwIHASsWDgRPAP8AG4KHMAIZuwECARMBOAEEAQoZBAkJAUcA/wAbgocwAhkBAb0FTAELGgUEDAFGAP8AHIKGMQIZvQkGAUECCxsUAkUA/wAegIcwAxm9CwIFTBdeAP8AHoCIMQEZvxEBAjMBFRYcAUEA/wAff4gxARnCDykBCgETAgEXXQD/AB9/iDECAwEUyQ0hAQ0BEhEFBiABOwD/ACB+iTEBGM0IAQMCAQICBgEHAQIDJAMDCggFGgIEAToA/wAhfIosAQUBF9UBAQECBQEDAggHBScICQUZAQEBBwE2AP8AIXyJLAEe3AMUBCkICQYiATYA/wAiagEPiiwBH/AEPQYDARoBAwE1AP8AImcDD4xL4gQJA0AIGwMCATQA/wAjZAISjDsBD+QDCAJCBgMBUgD/ACNlARGNOwER/wA4Ah8BNAD/ACRjARCQOgIQ6wE1AjYCCgEnAP8AJGIBEJEtAQwBEf8AIgJqAP8AJXKROwEQ/wQCARsCagD/ACVxkjoCEAgB9gEBAQQDGAIyATcA/wAmcJI6AhALAfYBAwcBAQIBDgRpAP8AJ26SOwIQGALnEQ4FaAD/ACdtkj0BEA0BCgPlEQ8FaAD/AChqkz4BEBgD5BEQBWgAFQH/ABJqkz4BEBcE4xIQBWgAFwH/ABBqkj8CDxUH2gEHEgEBDQZoAP8AKGqSURQH2AQFEgICDQZDASMA/wApaZJRFAfVCAUREQlkAP8AKmiSURIJ1QgBAgIQEgpjAP8AK2eRUhEL0yAQCj0BJQD/AC0NAlaRUREJAQHTIg4LPgEkAP8ALg0CVZFQDg3VJAwMYgD/ADANAVSRTw0Q0gECCwEZCgw+ASEBAQD/ADNfkS4CHg4P0AECKQkMQAEdBAD/ADRekE0QD88DASwFDmEA/wA2W5EtAR0REM4yBA5bAQUAVwEXAcVckEkTEM9EWQMEAP8AOFiTRxQQz0NZBAQA/wA5V5NGFQ/PRWAA/wA5RwEPlEQXDs5GYAD/ADlXlUEZDs1IXwD/ADlXlUEZDc5LPQEeAP8AOVaXPhsNy09bAP8AOTYBH5c+Gw0YAa5VWQD/ADlVmT0aDcVYLAIrAP8AOVSaPhkNEwGtXSwCBQEkAP8AOlKcPRgOEwKqYCwCKQD/ADpSnTwYDb9hLgInAP8AOVOdPBcOuwEBYy8CJgD/ADlRoDsXDbwqATswASUA/wA5UaA8Fg27alMA/wA5Sag8Fwy8aVMA/wA4Sak8Fwy8GQFPUwD/ADlHqjwXC7xrUgD/ADhFrTwXC7xtUAD/ADguARSvOxgLvG1QAP8AOC4BE7E5Ggm9b04A/wA5QLI2Hge/bk4A/wA4PrU0IgLCcEwA/wA4P7Qz5AEDbk0A/wA4P7Uy5QIBb0wA/wA4P7Uz5nBMAP8AOD+1M+ZwTAD/ADdAtTLncEwA/wA3QLYx6HBLAP8AN0C3MOhAAS5MAP8AN0C4LulBAi1LAP8ANkC6Leo/Ay1LAP8ANj69KuwNAjIBLUsA/wA2Pr0p7g0BMQIsTAD/ADY9vyjubUwA/wA2PMAn721MAP8ANToCAcAm8GxNAP8ANRkCH8Ql8T8BBQElTQD/ADU5AQLCJPI/AipNAP8ANTgCAcQi9DkBBQEqTQD/ADY3yB/2JQkMAQMBK00A/wA2N8ge9yIQCAEuTgD/ADYlAQ4BAckd+BwZM08A/wA1NAIByB35GhsyUAD/ADU2yRv7GB4IASdRAP8ANTXLGfsYIAYCJlIA/wA1NMwV/hAEAgEBIgQCJ1IA/wA0JwEMzQEBCP8ACg0tAwMmUwD/ADQnBAjRA/8AEAkvAgQBAiNTAP8ANCn/APAFNgICI0ABEgD/ADMr/wD/AC8iQQMQAP8AMiz/AP8AKwEEIEMCEAD/ADIs/wD/ACoBBx5DAw8A/wAyLv8A/wAwHkUBDwD/ADEv/wD/ADEdRQECAQwA/wAxLv8A/wAxHkYDDAD/ADAv/wD/ADIdRgQLAP8AMC7/AP8ANBgBAUkEAwMEAP8AMC3/AP8AOAkCB00KBQD/ADAr/wD/AD4EBARPCgUA/wAwJ/8A/wBMAVADAQUGAP8AMR//AP8AoQoIAP8AMCD/AP8AoggJAP8AMCD/AP8ATAEKAU0FCQD/AC8g/wD/AKYFCQD/AC8h/wD/AKUECgD/AC8ZAgX/AP8ATwQFAkQCBgMLAP8ALxn/AP8AVwpDBwEDDAD/AC8CARb/AP8AVwpDBhEA/wAuAgMV/wD/AFgIQwcRAP8ALgICFwIB/wD/AFQIQgcSAP8ALgEDFgIC/wD/AFQIQQcTAP8ALgICGP8A/wBXBQEBQAcUAP8AMRf/AP8AWgNBCBUACQL/ACYW/wD/AJ0IAgEUAP8AMRb/AP8AmwkYAP8ALQICFv8A/wCaCRkA/wArAQEEART/AP8AmQsZAP8ALgEBFP8A/wCaCxoA/wAtEAEE/wD/AJsMGgD/ACsEARH/AP8AnAwaAP8AKwIBE/8A/wCdAQEHHAD/ACoBAQcBDf8A/wChAx4A/wAuFf8AKgH/AHIBIgD/AC4Y/wD/AL0A/wAuGP8A/wC9AP8AKwEEFf8A/wC+AP8AKhr/AP8AvwD/ACoBAhX/AIQB/wA8AP8AKgQBEv8AhgH/ADsA/wAqF/8AhQP/ADoA/wAqAwEFAQz/AP8AwwD/ACsBARH/AP8AxQD/ACwBAQ//AP8AxgD/ACwQ/wD/AJ8BJwD/AC0P/wD/AMcA/wAvDhgDAQT/AP8ApgD/ACsBAQECAgEKFgEBAgED/wD/AKgA/wAsAQEQ/wD/AMUA/wAuBAMFAQH/AP8AxwD/ADABAQMCAQEG/wD/AMQA/wAwBwIF/wD/AMUA/wAwAwEDBAX/AP8AwwD/ADIBAQIBAgEH/wD/AMIA/wA2AQEBAQEBB1UC/wD/AGkA/wA2ElIB/wD/AGgA/wA3AgEEAQP/AP8AwQD/ADsBAQL/AP8AxAD/AEEB/wD/AMEA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AP8A/wD/AAQA/wD/AP8A/wAEAP8AfwH/AP8AgwD/AP8A/wD/AAQA/wD/AP8A/wAEAP8A/wD/AP8ABAD/AFoC/wD/AKcA/wBXAf8A/wCrAP8A/wD/AP8ABAD/AGAB/wD/AKIA/wBbBAIB/wD/AKEA/wBYAwEC/wD/AKUA/wBPAQQGAgL/AP8ApQD/AEsCBQQBAQEBBAH/AP8ApAD/AEwBAQb/AP8ArwD/AEsH/wDUAdsA/wBFAQUG/wDOA+AA/wBJB/8ASQWHAhkFvQD/AEYGAQICAQEB/wA/D38NDwouCwIDfQD/AEQBAQUDAf8AQhRPARAHAgQBCAIXCA4YAQMFCBxzAP8APgIEBf8ARAEEEFdREw8GJQICZwD/AD0CAgf/AD4CBhxGVgMLAkc5ASsA/wA9AQICAQT/AD0FAQEBMDCwAgRgAP8AQgX/ADdKHb9eAP8AQwX/ADJPGcQJAQcBSgD/AEIHAgH/ABQDE1IZzwEDAwNIAP8ANAYIC/8AEgMRVRffRAD/ADIBAgYDEQEB/wAPBg1TFus7AP8AKwEJBwIR3wIvCwECBFUNAQTwOQD/ACsCCQcCErMBIAElAg8TAVEP+jcA/wA3BwIRngEHAhABAwEICAYPAgIHAwQBDnIHAQH8AwMwAP8AKQYKBQMQmgIBAwcDEC0FCgh2CP8CECMA/wAxDgISkQMEBRTACP8AFSEA/wAtEgIRjAoDFALBCv8AGQEBGwDhAgMDAwM7BAIBBQgEDpHfCf8AHhoA4QsBA0QCAgUFEY3fBAEC/wAfHADxAggDNAcIEX8BCuMD/wAgHwDaAx8CAgUkBBEWhOYD/wAZAQkdAJYDQxIBDgEKAgMMAQEECQQBAQcbAgF//wD/AAwkAJYGQAIHLQcMBQEDJXIBC/8A/wAGAQIoAJoFBAcCAQYCBAMicnMCEf8A/wABKwCJAQoBDgQSAwYEGnNyAQkDAv8A/wAEKgB/AhUBEhMGBB1pAQN9/wD/AAQDAS0AfEgiZn//AP8ABTIAcW8Ba4D/AP8AAzMAZeJ0/wD/ABUyAFoBAgEC4HT/AP8AHDIAWAMD3HP/AP8AJDEAVwIJwoX/AP8AKDEAPgIDBhABCMR9/wD/ADAvAD4UCNRw/wD/ADUICR4APdsHEUgGHv8A/wA5LQBIygILVQ8X/wD/ADoDAgEEJABEzgUNGAUwEhb/AP8ANAEMAQIlAC4GEs8iBzMTF/8A/wAzNAAtCxjJAwEXBwMDLxUTBwv/AP8AITcAMgkc0Q0EBgUsFh0CCP8A/wAcOQBIAhDLHgINBBcXJQES/wD/AA83AFTUGgINBREYKf8A/wAdPQBY0gsCEQIDCQ8OKP8A/wAwNwBP71EHAf8A/wA0NwAuBg//AAJG/wD/AEI2AEr7Qv8A/wBJMgA+AQr8JxEI/wD/AE4vAE3/AAQTGQT/AP8ATQYFKgBI/wAID/8A/wB/JQAXCCH/ABMI/wD/AIchAB8TBAMD/wD/AP8ArhkALP8A/wD/AMkOACz/AP8A/wDVAgAAGBj/AP8A/wDTAAAxEP8A/wD/AMIAAP8A/wD/AP8ABAAA/wD/AP8A/wAEAAD/AP8A/wD/AAQAAP8A/wD/AP8ABAAA/wD/AP8A/wAEAAD/AP8A/wD/AAQAAP8A/wD/AP8ABAAA/wD/AP8A/wAEAAD/AP8A/wD/AAQAAP8A/wD/AP8ABAAA/wD/AP8A/wAEAAD/AP8A/wD/AAQAAP8A/wD/AP8ABAAA/wD/AP8A/wAEAA==";
var EARTH_CITIES = "4k0DS0YDOWQDs2QDXqEDtlcD1lMDvmADwF4DVrEDLE8Dr1wDllUDYaAD304D0kcD1WsDmjEDlEUDgToD2UoDgnYDy4gDQUQD0F8DfzcDSZEDpE0DioYDS3kD0GAD0FQD0GAD00gDuG0D1lwDtm0Dx2wDtFMDy1YDt2cDuWgDTa8DR1sDYJwDfUYDSkcDs18Dy3ADR0IDyX4DiYwDn1ADgUUCO1EC10QCl2kCtGUC668ClSsCwWAC0F8CRFACTUQCoV0CPFUCymICSUgCNmIC5rUClVMCyVQCRUQCxGgCzU8CW6oCs2ECfXgCXpYCl0cCOFsC1FICSz8Cy1oCZ4sC2T8CZIUCvkECMFACZJIC204CKUoCk6UCiTUCgksCiEQC2UgCSncCsU8CkEoC4E4CjbAC2EECelAC1kgCuFoChm4CmFICm3MCXaQCKTwC00sCm2ECmoEC1VUCUHEChj8CyFwCm4kCtVkCLVECz0oChjkC1UwCz4oCeUkC0kwC3FACXqAC1V8CmkwClaoClTgCuVkC0E4C1V0CgnUCPUAC1FsC0FgCc2sCk0kCyUwC2UoC5EIC010CR4MCx3gCUWUCqkwCmVACuGIC1UYC0UoCh0sCizsC2UECl2kCzIkC1VgC0lcCRVgCKDoCNUcCfjUCSUgCSXsC40kCikYCfjQCQEkCOmUCiVECsUUCy1QCRV8CzF8CXYICvFsCTmUC004Co0YCf3gC1UoCxXoCU5kC008C004CTXACoVYC3U8CzUYC01ICtV8CXZcCn2oCTGUCy2IC0lACz1ECkkEC1lUChnoCRkUCKT8CV6MC7KYCmVACR0YCLkwC4E4CkzMCS3ACT3EChzQCs2ACVYQC1VMCyoQCLE8CgzcCtl8Cz0YCjjYCe08CSIACoZoCtnAC2D4CjTwCKUsChUAC1VMCtVQC1zwC10UCREgC0UwCpFECiHoCKUkC0l4Ct1kCzmECT5cChXMClZkCv18CLVECTWQC0q0CumYCslUCtXECtFICWLECh0ECem4CdnIClEcCN2ICtGMCOlYCPEgC2kwCylYCym8C01wCmTkCsFwCgHcCUqwC0lECpFwCyHsCl6QChXECO1EC2U4CQkcCQGwCgz8Cl38CoEoCgzYC2HUCg0ICt1YCylMCzokCtlcCujICQUMCnGECp1wC+7QCioYCk5ACulwCRlcCtlcCk6QClJUCvV4CnkwCqi8Csk8CxGACvV8CkIgCt3ECmUsCuF8CRHECR3MCnzAC1EQCiDsC1FACjCsC1IcCsmACvV4CpVYChD4Cy04CyloCe0sCtVMCY5wCtkICVa4CuVsCg3cCZo0CkEMCjlICSE0CijkCOlUCfDACfm4CSj8C4rECNlsCtU8CuWgCozQCszICzl8CojECkSoCtWMCLzcChjwCn0cCzVECoH0Cn0QCi5ICjkACuWECqzECZ4gCsEkCiDECQE4CmVICezQCLzQCtWYCnD0CmDsCyEwCSUsCgjgCvF4CeHcCYIMCgzUCmFICP2sCXacCkrAChHkC3D0CTEUCpzICz1kCSEMCnF0CfE8CzGkBxlwBn20Bpy0BolMBs1oBOGABlT4By0kBim4BRlUBmjsBzlwBnzoBwVoBtlQBt1oBMEYB3D8BQGIB0FgBtnMBtXABg3QBt3AB2HcBPEwBQmwBSWYBxGMBwTABnm8BQm4Bl0oBgWwBSUoBYYcB2loBNE4BiW8BjkUBvFgBT64BtWoBTLQBtm4BSnEBLlEByzwB1kIBnIUBO0UBQkwBfUIBuWEBt28BelMBoVQByocBiUkBfTcBlYIBOmABtVMBx4EBTa4BtkkBgUIBmzYBvGMBoDYBtEMBhysBjXkBhHgBUaUBkEYBtVwBdnMB0FYBMVIBTZcB13EBvl0BM1wBf0gBWJYBt1gBz4sBkTkBf0ABf00BNFcBtVEBOk0Bt1cBEGEBQFUBs1ABWZwBtW0B1nYBr1UBSIsBj4gBgXYBjjkBSUIByGYBNFIBn2wBtGgBU3QBkS8BdGYBjTIBPkABqV4Bg20BqUoBiz8B0FwBOWgBrlMBr0cBlJwBjUEBhXYBlD0BikoBn1IBSkMBiIYBRE0Bs0YBm0ABhkEBl5MBojMBjYcBOzkBTT0BllMBtmQBm2oBiTcBK0sBmUUBl1sBnC4BhEwB0YQBpl0Bn00BuzQBMVYBqJwB4UwB3UIByTUBmJYBvGMBwkMB3zsBO2QBkX8Bhn8BP2oBzn0B0GABfHUBo1oBXZoBXqEBV7UBSmMBzooBXp0BpzYBmVcBuUEBkTIBQmIB664BvTMBOlsBvC8B3lABgDkBO2cBmJwBok4B7KcBKT8BnDIBri8Bw3gBUaMBnzQBl1UBtUgBmFMBfTABhUsBtmIBoj4Bi0UBW38Bj0QBl4MBNUgByEoBmmQBVawBiEABtlUBtmcBZJEBPmgBrE8BplIBn3IBvDEBsUQBjkMBkqkBp1kBTIUBr0wBoywBszkBezIB1WgBT6wB0oEBh3cBzl4BhTsBTHQBfj0BiXIB3FEBjjIBOVkBkqcBmDQBjDsBP1QBllkBko8BqTQB4E0BSpEBfk4BuEsBk5IBm4gBdG8BmH4BmWoBmS8BtCkBRk8BxmUBRocBkSsB+7oBlW0BkW4Bm5UB1nABilIBSX4BW6kBqi0BPUUByFgBl0ABeUQBdVgBSngB+7QBik0BNF8B138BsFgB+r0BnUABvVwBk6kBTZMBzDYBfHABUkABskMBWKYBnCQB2oUBeVIBmH8BSIwBOVkBLDwBsjcBTXMBmYQBlpkBk64B";

// desktop-src/earth.js
var cached = null;
function decode(text) {
  const raw = atob(text);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
function unpackLand(w, h) {
  const runs = decode(EARTH_LAND);
  const land = new Uint8Array(w * h);
  let at = 0;
  for (let row = 0; row < h; row++) {
    let col = 0;
    let cur = 0;
    for (; ; ) {
      const n = runs[at++];
      if (n === 0 && col >= w) break;
      if (n === void 0) break;
      for (let k = 0; k < n && col < w; k++) land[row * w + col++] = cur;
      cur ^= 1;
    }
  }
  return land;
}
function seeded(i, k) {
  let h = Math.imul(i * 374761393 + k * 668265263, 1274126177);
  h ^= h >>> 13;
  h = Math.imul(h, 1103515245);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function spreadCities(w, h, land) {
  const glow = new Float32Array(w * h);
  const add = (x, y, a) => {
    const ix = (Math.round(x) % w + w) % w;
    const iy = Math.round(y);
    if (iy < 0 || iy >= h) return;
    glow[iy * w + ix] = Math.min(1, glow[iy * w + ix] + a);
  };
  const bytes = decode(EARTH_CITIES);
  const sx = w / 256;
  const sy = h / 256;
  for (let i = 0; i + 2 < bytes.length; i += 3) {
    const cx = bytes[i] * sx;
    const cy = bytes[i + 1] * sy;
    const m = bytes[i + 2];
    const r = m + 1;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= r * r) add(cx + dx, cy + dy, (0.2 + 0.15 * m) * Math.exp(-d / (m + 0.6)));
      }
    }
    for (let k = 0; k < m * 9; k++) {
      const tx = cx + (seeded(i, k) - 0.5) * 9 * m;
      const ty = cy + (seeded(k, i) - 0.5) * 5 * m;
      const ix = (Math.round(tx) % w + w) % w;
      const iy = Math.round(ty);
      if (iy >= 0 && iy < h && land[iy * w + ix]) add(tx, ty, 0.22);
    }
  }
  return glow;
}
function earthPixels() {
  if (cached) return cached;
  const [w, h] = EARTH_SIZE;
  const land = unpackLand(w, h);
  const glow = spreadCities(w, h, land);
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = land[i] * 255;
    data[i * 4 + 1] = Math.round(glow[i] * 255);
    data[i * 4 + 3] = 255;
  }
  cached = { width: w, height: h, data };
  return cached;
}

// desktop-src/shader.js
var VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;
var COMMON = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_c0, u_c1, u_c2, u_c3, u_c4;
uniform float u_n;
uniform float u_scale, u_intensity, u_density, u_seed;
uniform vec2 u_dir;
uniform float u_cell, u_levels, u_pattern;
uniform sampler2D u_glyphs;
uniform float u_glyphCount;
uniform sampler2D u_tex;
uniform float u_invert;
uniform vec3 u_pointer;
uniform float u_pmode;
uniform vec2 u_pvel;
uniform vec3 u_click0, u_click1, u_click2, u_click3;
uniform vec4 u_life;
uniform vec4 u_life2;
uniform vec4 u_clock;
uniform vec4 u_weather;
uniform vec4 u_react;
uniform float u_spin;
uniform vec2 u_drift;
#define L_SEND u_life.x
#define L_THINK u_life.y
#define L_TOOL u_life.z
#define L_DONE u_life.w
#define L_STREAM u_life2.x
#define L_GUST u_life2.y
#define L_FLASH u_life2.z
#define L_TOOLX u_life2.w
#define C_HOUR u_clock.x
#define C_DECL u_clock.y
#define C_OFFSET u_clock.z
#define C_LIVING u_clock.w
#define W_DRIFT u_drift.x
#define G_DRIFT u_drift.y
#define N_SEND (u_react.x < 0.5 ? L_SEND : 0.0)
#define N_THINK (u_react.y < 0.5 ? L_THINK : 0.0)
#define N_TOOL (u_react.z < 0.5 ? L_TOOL : 0.0)
#define N_DONE (u_react.w < 0.5 ? L_DONE : 0.0)

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = r * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Twinkling point stars in a cell grid; shared by every sky.
float stars(vec2 p, float cells, float t, float seed, float density) {
  vec2 g = p * cells;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id + seed);
  float alive = step(h, density);
  vec2 o = (vec2(hash(id + seed + 3.1), hash(id + seed + 7.7)) - 0.5) * 0.7;
  float d = length(f - o);
  float tw = 0.55 + 0.45 * sin(t * (0.8 + 2.4 * h) + h * 40.0);
  float size = 0.05 + 0.09 * hash(id + seed + 1.3);
  return alive * tw * (smoothstep(size, 0.0, d) + 0.3 * smoothstep(size * 3.5, 0.0, d));
}

// A 1D ridgeline (mountain silhouettes): ridged fbm, sharp peaks and soft valleys.
float ridge(float x, float seed) {
  float h = 0.0;
  float a = 0.5;
  float f = 1.0;
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(noise(vec2(x * f, seed + float(i) * 7.3)) * 2.0 - 1.0);
    h += a * n * n;
    f *= 2.07;
    a *= 0.48;
  }
  return h;
}

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0) * (u_n - 1.0);
  vec3 c = mix(u_c0, u_c1, clamp(t, 0.0, 1.0));
  c = mix(c, u_c2, clamp(t - 1.0, 0.0, 1.0));
  c = mix(c, u_c3, clamp(t - 2.0, 0.0, 1.0));
  c = mix(c, u_c4, clamp(t - 3.0, 0.0, 1.0));
  return c;
}

float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }
float bayer2s(vec2 a) { return bayer2(a); }
float ign(vec2 a) { return fract(52.9829189 * fract(dot(a, vec2(0.06711056, 0.00583715)))); }

float flakeLayer(vec2 p, float t, float cells, float speed, float shift, float dens, float seed, float rad) {
  float yy = p.y + t * speed;
  float xx = p.x - shift * speed + sin(yy * 4.0 + seed) * 0.03;
  vec2 g = vec2(xx, yy) * cells;
  vec2 id = floor(g);
  if (hash(id + seed) > dens) return 0.0;
  vec2 c = vec2(0.2) + 0.6 * vec2(hash(id + seed + 3.1), hash(id + seed + 7.7));
  float r = (0.08 + 0.1 * hash(id + seed + 1.3)) * rad;
  return smoothstep(r, r * 0.55, length(fract(g) - c));
}
`;
var ENGINE_SRC = {
  radiance: `
float engine(vec2 p, float t) {
  vec2 c = vec2(0.3, 0.03);
  vec2 d = p - c;
  float r = length(d);
  float a = atan(d.y, d.x) + t * 0.012;
  float r0 = 0.165;
  float n = 200.0;
  float k = a / 6.28318 * n;
  float id = floor(k);
  float f = abs(fract(k) - 0.5);
  float h = hash(vec2(id, 3.7));
  float len = 0.18 + 0.62 * pow(hash(vec2(id, 9.1)), 1.4);
  float line = 1.0 - smoothstep(0.06 + 0.06 * h, 0.16 + 0.06 * h, f);
  float reach = smoothstep(r0 + 0.004, r0 + 0.02, r) * (1.0 - smoothstep(r0 + len * 0.75, r0 + len, r));
  float sheaf = 0.45 + 0.9 * smoothstep(0.5, 0.95, noise(vec2(a * 2.6, 1.7)));
  float shimmer = 0.65 + 0.35 * sin(t * (0.5 + h) + h * 30.0);
  float rays = line * reach * sheaf * shimmer * (0.5 + 0.5 * h);
  float disc = 1.0 - smoothstep(r0 - 0.003, r0, r);
  float hatch = smoothstep(0.35, 0.85, 0.5 + 0.5 * sin((p.y + 0.02 * fbm(d * 9.0)) * 540.0));
  float engraving = disc * (0.18 + 0.42 * hatch * smoothstep(0.25, 0.75, fbm(d * 10.0 + t * 0.03)));
  float ring = exp(-abs(r - r0) * 300.0);
  float dots = exp(-abs(r - r0 - 0.03) * 420.0) * step(0.55, fract(a * 72.0 / 6.28318));
  float field = 0.07 * fbm(p * 2.5 + t * 0.015) + 0.14 * exp(-r * 4.5);
  return clamp(field + rays + engraving + ring * 0.85 + dots * 0.5, 0.0, 1.0);
}`,
  temple: `
float tBox(vec2 p, vec2 c, vec2 b) {
  vec2 d = abs(p - c) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// One cell of a Greek key: c runs 0..1 along the band and 0..1 across it; distance to the stroke.
float tKey(vec2 c) {
  float d = segDist(c, vec2(0.0, 0.0), vec2(1.0, 0.0));
  d = min(d, segDist(c, vec2(0.0, 0.0), vec2(0.0, 1.0)));
  d = min(d, segDist(c, vec2(0.0, 1.0), vec2(0.75, 1.0)));
  d = min(d, segDist(c, vec2(0.75, 1.0), vec2(0.75, 0.25)));
  d = min(d, segDist(c, vec2(0.75, 0.25), vec2(0.25, 0.25)));
  d = min(d, segDist(c, vec2(0.25, 0.25), vec2(0.25, 0.75)));
  return min(d, segDist(c, vec2(0.25, 0.75), vec2(0.5, 0.75)));
}

// Backlit marble, engraved: dark stone in fine diagonal hatching, flutes, and a bright rim where the
// light wraps the edge. x runs -1..1 across the drum.
float tFluted(float x, vec2 p) {
  float f = fract((x * 0.5 + 0.5) * 5.0);
  float flute = 1.0 - smoothstep(0.0, 0.16, min(f, 1.0 - f));
  float hatch = smoothstep(0.7, 1.0, 0.5 + 0.5 * sin((p.x + p.y) * 640.0));
  return 0.07 + 0.16 * flute + 0.1 * hatch + 0.62 * smoothstep(0.66, 0.97, abs(x));
}

// A column drum adrift: centre c, half size b, tilted by ang. Returns (distance, value).
vec2 tDrum(vec2 p, vec2 c, vec2 b, float ang) {
  vec2 q = p - c;
  float s = sin(ang);
  float k = cos(ang);
  q = vec2(k * q.x + s * q.y, -s * q.x + k * q.y);
  vec2 dd = abs(q) - b;
  float sd = length(max(dd, 0.0)) + min(max(dd.x, dd.y), 0.0);
  float val = tFluted(q.x / b.x, q) + 0.5 * exp(-abs(abs(q.y) - b.y) * 600.0);
  return vec2(sd, val);
}

// A white feather adrift: shaft, a vane in fine engraved barbs, a curved tip. Returns (coverage, value).
vec2 tFeather(vec2 p, vec2 c, float ang, float L, float px) {
  vec2 q = p - c;
  float s = sin(ang);
  float k = cos(ang);
  q = vec2(k * q.x + s * q.y, -s * q.x + k * q.y);
  float y = q.y / L;
  float x = q.x + 0.1 * L * (4.0 * y * y - 1.0);
  float w = 0.17 * L * sqrt(max(1.0 - 4.0 * y * y, 0.0)) * (0.75 + 0.35 * (y + 0.5));
  float vane = (1.0 - smoothstep(-px, px, abs(x) - w)) * step(-0.42, y);
  float shaft = (1.0 - smoothstep(0.0012, 0.0012 + px, abs(x))) * step(-0.62, y) * step(y, 0.48);
  float barbs = smoothstep(0.35, 0.8, 0.5 + 0.5 * sin((abs(x) * 0.7 - q.y) * 900.0));
  float edge = exp(-abs(abs(x) - w) * 900.0) * vane;
  float cov = max(vane, shaft);
  return vec2(cov, min(0.42 + 0.3 * barbs * vane + 0.3 * edge + 0.35 * shaft, 0.74));
}

// The top of a bank of cumulus: the highest of a row of round puffs.
float tPuffs(float x, float base, float w, float seed) {
  float top = base - 1.0;
  float cell = floor(x / w);
  for (int i = -2; i <= 2; i++) {
    float ci = cell + float(i);
    float cx = (ci + 0.5 + 0.35 * (hash(vec2(ci, seed)) - 0.5)) * w;
    float rr = w * (0.6 + 0.9 * hash(vec2(ci, seed + 1.7)));
    float dx = x - cx;
    top = max(top, base + 0.25 * rr * hash(vec2(ci, seed + 4.1)) + 0.62 * sqrt(max(rr * rr - dx * dx, 0.0)));
  }
  return top;
}

// Inside a cloud: a silver lining at its top edge where the sun is behind, engraved lines below it.
float tCloud(vec2 p, float top, float lit, float t) {
  float dIn = max(top - p.y, 0.0);
  float body = (0.45 + 0.55 * fbm(vec2(p.x * 5.0 + t * 0.01, p.y * 9.0))) * exp(-dIn * 7.0) * lit;
  float lines = smoothstep(1.0 - body, 1.12 - body, 0.5 + 0.5 * sin(p.y * 560.0 + 2.0 * body));
  return 0.1 + 0.42 * lines * body + 0.12 * body + 0.65 * lit * exp(-dIn * 240.0);
}

float engine(vec2 p, float t) {
  float px = 1.2 / u_res.y;
  vec2 T = vec2(0.3, -0.02);
  vec2 S = T + vec2(0.0, 0.1);
  float R = 0.2;
  vec2 d = p - S;
  float r = length(d);
  float a = atan(d.y, d.x);
  float lit = 0.3 + 0.7 * exp(-abs(p.x - S.x) * 2.5);

  // Sky: Nous blue deepening upward, a soft glow around the sun, engraved horizontal hatching, a few stars.
  float v = 0.1 + 0.1 * smoothstep(0.5, -0.25, p.y) + 0.22 * exp(-r * 3.2) + 0.05 * fbm(p * 2.0 + vec2(t * 0.01, 0.0));
  v += 0.035 * smoothstep(0.6, 1.0, 0.5 + 0.5 * sin(p.y * 420.0 + 2.0 * fbm(p * 3.0)));
  v += 0.5 * stars(p + vec2(t * 0.002, 0.0), 26.0, t, 11.0, 0.12) * smoothstep(0.05, 0.4, p.y);

  // Engraved rays fanning out behind everything; they stay white, the gold is the sun's alone.
  float k = (a + t * 0.01) / 6.28318 * 180.0;
  float id = floor(k);
  float h = hash(vec2(id, 3.7));
  float len = (0.15 + 0.75 * pow(hash(vec2(id, 9.1)), 1.3)) * (1.0 + 0.45 * N_THINK);
  float line = 1.0 - smoothstep(0.05 + 0.05 * h, 0.14 + 0.06 * h, abs(fract(k) - 0.5));
  float r0 = R + 0.06;
  float reach = smoothstep(r0, r0 + 0.02, r) * (1.0 - smoothstep(r0 + len * 0.7, r0 + len, r));
  float sheaf = 0.4 + 0.9 * smoothstep(0.45, 0.95, noise(vec2(a * 2.6, 1.7 + t * 0.02)));
  float shimmer = 0.6 + 0.4 * sin(t * (0.4 + h) + h * 30.0);
  v = min(v + 0.75 * line * reach * sheaf * shimmer * (0.45 + 0.55 * h) * (1.0 + 0.8 * N_THINK), 0.74 + 0.14 * N_THINK);

  // An astrolabe circle with fine ticks, two small bodies on slow orbits.
  float rO = R + 0.19;
  float ticks = (1.0 - smoothstep(0.04, 0.08, abs(fract(a / 6.28318 * 72.0) - 0.5) * 2.0 - 0.9)) * step(rO, r) * step(r, rO + 0.01);
  v = max(v, 0.38 * exp(-abs(r - rO) * 1400.0) + 0.3 * ticks);
  for (int m = 0; m < 2; m++) {
    float am = t * (0.03 + 0.015 * float(m)) + float(m) * 2.6;
    vec2 body = S + vec2(cos(am), sin(am)) * (rO + 0.005);
    v = max(v, 0.75 * (1.0 - smoothstep(0.004, 0.006, length(p - body))));
  }

  // A Greek key ring turning slowly around the sun, between two fine circles.
  float r1 = R + 0.016;
  float r2 = R + 0.05;
  float band = step(r1, r) * step(r, r2);
  float u = (a / 6.28318 + 0.5) * 44.0 + t * 0.03;
  float key = 1.0 - smoothstep(0.06, 0.1, tKey(vec2(fract(u), (r - r1) / (r2 - r1) * 1.3 - 0.15)));
  v = mix(v, 0.2 + 0.55 * key, band);
  v += 0.5 * (exp(-abs(r - r1 + 0.004) * 900.0) + exp(-abs(r - r2 - 0.004) * 900.0));

  // The sun: an engraved disc with a hot gold core and a bright rim.
  float hatch = smoothstep(0.3, 0.8, 0.5 + 0.5 * sin((d.y + 0.015 * fbm(d * 8.0 + t * 0.02)) * 380.0));
  float sun = 0.5 + 0.25 * hatch + 0.45 * exp(-r / R * 2.2);
  v = mix(v, sun, 1.0 - smoothstep(R - px, R, r));
  v += 0.6 * exp(-abs(r - R) * 400.0);

  // The far bank of cloud, behind the temple.
  float topB = tPuffs(p.x + t * 0.004, -0.19, 0.045, 3.0);
  v = mix(v, tCloud(p, topB, lit, t), smoothstep(topB + px, topB - px, p.y));

  // The temple, backlit: three steps, six columns (one broken), its roof floating free above them.
  vec2 q = p - T;
  float cov = 0.0;
  float stone = 0.0;
  for (int s = 0; s < 3; s++) {
    float fs = float(s);
    float top = -0.13 - 0.016 * fs;
    float c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, top - 0.008), vec2(0.235 + 0.016 * fs, 0.008)));
    stone = mix(stone, 0.08 + 0.1 * smoothstep(0.7, 1.0, 0.5 + 0.5 * sin((q.x + q.y) * 640.0)) + 0.55 * exp(-abs(q.y - top) * 900.0), c);
    cov = max(cov, c);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float cx = -0.19 + fi * 0.076;
    float broken = step(3.5, fi) * step(fi, 4.5);
    float top = mix(0.06, -0.02 + 0.016 * noise(vec2(q.x * 90.0, fi)), broken);
    float hw = 0.0165 - 0.0025 * clamp((q.y + 0.13) / 0.19, 0.0, 1.0);
    float c = 1.0 - smoothstep(-px, px, max(abs(q.x - cx) - hw, max(-0.13 - q.y, q.y - top)));
    stone = mix(stone, tFluted((q.x - cx) / hw, q), c);
    cov = max(cov, c);
    float cap = min(tBox(q, vec2(cx, 0.065), vec2(0.021, 0.005)), tBox(q, vec2(cx, 0.074), vec2(0.026, 0.004)));
    c = (1.0 - smoothstep(-px, px, cap)) * (1.0 - broken);
    stone = mix(stone, 0.08 + 0.5 * exp(-abs(q.y - 0.078) * 900.0) + 0.35 * exp(-abs(q.y - 0.07) * 900.0), c);
    cov = max(cov, c);
  }
  // The broken column's upper drums drift up into the light.
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    vec2 dr = tDrum(q, vec2(0.114 + 0.006 * sin(t * 0.2 + fj * 2.4), 0.014 + 0.042 * fj + 0.006 * sin(t * 0.5 + fj * 2.0)),
                    vec2(0.0145, 0.016), 0.14 * sin(t * 0.3 + fj * 1.7) + 0.1 * (fj - 1.0));
    float c = 1.0 - smoothstep(-px, px, dr.x);
    stone = mix(stone, dr.y, c);
    cov = max(cov, c);
  }
  // Entablature and pediment, lifted on the light.
  float L = 0.034 + 0.006 * sin(t * 0.4) + 0.016 * N_SEND;
  float yA = 0.078 + L;
  float c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, yA + 0.011), vec2(0.225, 0.011)));
  stone = mix(stone, 0.08 + 0.5 * exp(-abs(q.y - yA) * 900.0) + 0.4 * exp(-abs(q.y - yA - 0.022) * 900.0) + 0.2 * exp(-abs(q.y - yA - 0.011) * 900.0), c);
  cov = max(cov, c);
  float yF = yA + 0.022;
  c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, yF + 0.013), vec2(0.225, 0.013)));
  float fkey = 1.0 - smoothstep(0.07, 0.11, tKey(vec2(fract(q.x / 0.026 + 0.5), (q.y - yF) / 0.026 * 1.3 - 0.15)));
  stone = mix(stone, 0.09 + 0.5 * fkey, c);
  cov = max(cov, c);
  float yC = yF + 0.026;
  c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, yC + 0.005), vec2(0.24, 0.005)));
  float dentils = step(0.5, fract(q.x * 110.0)) * step(q.y, yC + 0.004);
  stone = mix(stone, 0.1 + 0.2 * dentils + 0.55 * exp(-abs(q.y - yC - 0.01) * 900.0), c);
  cov = max(cov, c);
  float yP = yC + 0.01;
  float ped = min(q.y - yP, yP + 0.07 * (1.0 - abs(q.x) / 0.24) - q.y);
  c = smoothstep(-px, px, ped);
  float inner = min(q.y - yP - 0.007, yP + 0.07 * (1.0 - abs(q.x) / 0.24) - 0.011 - q.y);
  float emblem = length(q - vec2(0.0, yP + 0.024));
  float pedVal = 0.08 + 0.1 * smoothstep(0.7, 1.0, 0.5 + 0.5 * sin((q.x + q.y) * 640.0)) + 0.5 * exp(-abs(inner) * 800.0)
    + 0.6 * (1.0 - smoothstep(0.007, 0.0085, emblem)) + 0.4 * exp(-abs(emblem - 0.012) * 1600.0);
  pedVal += N_TOOL * 0.7 * exp(-abs(q.x + 0.26 - 0.52 * fract(t * 0.45)) * 70.0) * exp(-abs(inner) * 300.0);
  stone = mix(stone, pedVal, c);
  cov = max(cov, c);
  v = mix(v, stone, cov);
  v += 0.1 * exp(-r * 4.0) + 0.32 * N_DONE * exp(-r * 5.0);

  // Feathers drifting down past the temple, swaying as they fall.
  for (int f = 0; f < 5; f++) {
    float ff = float(f);
    float hx = hash(vec2(ff, 21.0));
    float fall = fract(hash(vec2(ff, 5.0)) - t * (0.004 + 0.003 * hx));
    vec2 fc = vec2(mix(-0.7, 0.85, fract(hx + ff * 0.37)) + 0.03 * sin(t * 0.45 + ff * 2.3), 0.52 - fall * 1.0);
    vec2 fe = tFeather(p, fc, 0.9 * sin(t * 0.35 + ff * 1.7) + 0.6 * (hx - 0.5), 0.06 + 0.035 * hash(vec2(ff, 9.0)), px);
    v = mix(v, fe.y, fe.x);
  }

  // The near bank of cloud, over the temple's lowest step, in stacked puffs.
  float drift = p.x - t * 0.007;
  float topF = tPuffs(drift, -0.255, 0.07, 9.0);
  float e1 = tPuffs(drift + 0.031, -0.32, 0.065, 13.0);
  float e2 = tPuffs(drift + 0.017, -0.39, 0.085, 17.0);
  float cf = tCloud(p, topF, lit * 0.95, t);
  cf = mix(cf, tCloud(p, e1, lit * 0.85, t), step(p.y, e1));
  cf = mix(cf, tCloud(p, e2, lit * 0.75, t), step(p.y, e2));
  v = mix(v, cf, smoothstep(topF + px, topF - px, p.y));

  // Motes rising in the glow.
  v += 0.6 * stars(p + vec2(0.0, -t * 0.015), 55.0, t * 2.0, 5.0, 0.08) * exp(-r * 3.0);
  return clamp(v, 0.0, 1.0);
}`,
  summit: `
float engine(vec2 p, float t) {
  float drift = t * 0.005;
  float v = 0.16 + 0.44 * smoothstep(0.55, -0.1, p.y);
  vec2 sp = vec2(0.42, 0.13);
  float sd = length(p - sp);
  v += 0.5 * exp(-sd * 8.0);
  v = max(v, smoothstep(0.065, 0.059, sd));
  float wisps = fbm(vec2(p.x * 1.2 + t * 0.007, p.y * 7.5 - 1.3));
  v += 0.16 * smoothstep(0.55, 0.85, wisps) * smoothstep(-0.02, 0.22, p.y);
  v += 0.55 * stars(p + vec2(drift * 0.2, 0.0), 24.0, t, 3.0, 0.3) * smoothstep(0.12, 0.45, p.y);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float base = 0.04 - fi * 0.12;
    float amp = 0.17 + fi * 0.07;
    float x = (p.x + drift * (fi + 1.0)) * (1.1 + fi * 0.45) + fi * 13.0;
    float h = base + amp * ridge(x, fi * 4.0);
    float fog = 0.12 * smoothstep(0.07, 0.0, abs(p.y - (base - 0.015))) * (0.6 + 0.4 * fbm(vec2(p.x * 3.0 - t * 0.02, fi)));
    if (p.y < h) {
      float tone = 0.44 - fi * 0.13;
      float rim = smoothstep(0.01, 0.0, h - p.y) * (0.24 - fi * 0.05) * smoothstep(-0.6, 0.5, p.x);
      v = tone + rim;
    }
    v += fog * (1.0 - fi * 0.2);
  }
  return clamp(v, 0.0, 1.0);
}`,
  clouds: `
float engine(vec2 p, float t) {
  float hz = 0.03;
  float v = 0.34 + 0.38 * smoothstep(0.55, hz, p.y);
  vec2 sp = vec2(-0.4, hz + 0.07);
  float sd = length(p - sp);
  v += 0.5 * exp(-sd * 6.0);
  v = max(v, smoothstep(0.05, 0.045, sd));
  float ang = atan(p.y - sp.y, p.x - sp.x);
  v += 0.1 * smoothstep(0.55, 1.0, noise(vec2(ang * 9.0, t * 0.04))) * exp(-sd * 1.8) * step(sp.y, p.y);
  v += 0.12 * smoothstep(0.55, 0.8, fbm(vec2(p.x * 1.4 + t * 0.008, p.y * 8.0))) * step(hz + 0.12, p.y);
  if (p.y < hz) {
    float z = 0.36 / (hz - p.y + 0.035);
    vec2 c = vec2(p.x * z * 0.9 + t * 0.025, z * 0.55 + t * 0.018);
    float dens = fbm(c * 0.85);
    float puff = smoothstep(0.38, 0.72, dens);
    float lit = clamp(dens - fbm(c * 0.85 + vec2(0.22, -0.1)), -0.3, 0.3);
    float cloud = 0.4 + 0.42 * puff + 1.5 * lit;
    float near = smoothstep(16.0, 2.0, z);
    v = mix(v, cloud, near * (0.55 + 0.45 * puff));
    v = mix(v, 0.7, smoothstep(5.0, 13.0, z) * 0.55);
  }
  return clamp(v, 0.0, 1.0);
}`,
  moonsea: `
float engine(vec2 p, float t) {
  float hz = -0.06;
  vec2 mp = vec2(0.34, 0.23);
  float md = length(p - mp);
  if (p.y > hz) {
    float v = 0.05 + 0.16 * smoothstep(0.5, hz, p.y);
    v += 0.7 * stars(p, 32.0, t, 2.0, 0.4) * (1.0 - exp(-md * 5.0));
    v += 0.32 * exp(-md * 7.0);
    float disc = smoothstep(0.07, 0.066, md);
    float maria = fbm((p - mp) * 26.0);
    v = mix(v, 0.86 + 0.14 * smoothstep(0.35, 0.65, maria) - 0.14 * smoothstep(0.58, 0.78, maria), disc);
    v += 0.1 * smoothstep(0.55, 0.8, fbm(vec2(p.x * 2.0 - t * 0.01, p.y * 9.0))) * exp(-md * 3.0);
    return clamp(v, 0.0, 1.0);
  }
  float depth = hz - p.y;
  float z = 0.22 / (depth + 0.01);
  vec2 w = vec2(p.x * z * 7.0, z * 2.6 + t * 0.32);
  float waves = noise(w) * 0.6 + noise(w * 2.3 + t * 0.2) * 0.4;
  float spread = 0.025 + depth * 0.85;
  float path = exp(-pow((p.x - mp.x) / spread, 2.0));
  float glint = smoothstep(0.64, 0.86, waves) * path;
  float sea = 0.05 + 0.1 * waves * clamp(1.0 - depth * 1.3, 0.0, 1.0) + 0.14 * exp(-depth * 28.0);
  return clamp(sea + glint + path * 0.07, 0.0, 1.0);
}`,
  dunes: `
float dune(float x, float fi) {
  float k = x * (1.4 + fi * 0.6) + fi * 3.7;
  float w = 0.5 + 0.5 * sin(k + 0.6 * sin(k * 0.5 + fi));
  return pow(w, 1.8) + 0.18 * fbm(vec2(x * 1.5, fi * 3.1));
}
float engine(vec2 p, float t) {
  float hz = -0.02;
  float v = 0.3 + 0.4 * smoothstep(0.55, hz, p.y);
  vec2 sp = vec2(0.3, hz + 0.11);
  float sd = length(p - sp);
  v += 0.45 * exp(-sd * 5.0);
  v = max(v, smoothstep(0.11, 0.104, sd));
  v += 0.08 * smoothstep(0.6, 0.85, fbm(vec2(p.x * 1.2 + t * 0.006, p.y * 9.0))) * step(hz + 0.05, p.y);
  float x = p.x + sin(p.y * 240.0 + t * 3.0) * 0.003 * smoothstep(0.07, 0.0, abs(p.y - hz));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float xs = x + t * 0.004 * (fi + 1.0);
    float base = hz - 0.04 - fi * 0.15;
    float amp = 0.07 + fi * 0.06;
    float crest = base + amp * dune(xs, fi);
    if (p.y < crest) {
      float e = 0.004;
      float slope = (dune(xs + e, fi) - dune(xs - e, fi)) / (2.0 * e) * amp;
      float lit = smoothstep(0.25, -0.25, slope);
      float depth = clamp((crest - p.y) / (amp + 0.1), 0.0, 1.0);
      float tone = mix(0.12, 0.5, lit) - fi * 0.05 - depth * 0.08;
      float ripples = 0.035 * lit * smoothstep(0.2, 1.0, sin((p.y - crest) * 380.0 + xs * 22.0 + fbm(p * 6.0) * 4.0));
      float edge = smoothstep(0.005, 0.0, crest - p.y) * 0.22;
      float blow = smoothstep(0.03, 0.0, crest - p.y) * smoothstep(0.6, 0.9, noise(vec2(p.x * 30.0 - t * 2.0, p.y * 60.0))) * 0.2;
      v = tone + ripples + edge + blow;
    }
  }
  return clamp(v, 0.0, 1.0);
}`,
  blackhole: `
float disk(vec2 q, float t) {
  float rd = length(q);
  float a = atan(q.y, q.x);
  float inner = 0.15;
  float outer = 0.78;
  float band = smoothstep(inner, inner + 0.02, rd) * (1.0 - smoothstep(outer * 0.45, outer, rd));
  float swirl = fbm(vec2(rd * 10.0, a * 2.0 + t * 0.9 / (rd + 0.15)));
  float lanes = 0.5 + 0.5 * sin(rd * 120.0 + swirl * 7.0);
  float heat = pow(1.0 - clamp((rd - inner) / (outer - inner), 0.0, 1.0), 1.7);
  float arms = pow(0.5 + 0.5 * sin(a * 2.0 - log(rd + 0.02) * 7.0 - t * 2.4), 6.0);
  float hot = exp(-length(q - vec2(cos(t * 1.9), sin(t * 1.9)) * (inner + 0.07)) * 16.0);
  return band * (0.18 + 0.82 * heat) * (0.5 + 0.5 * swirl) * (0.7 + 0.3 * lanes) * (1.0 + 0.85 * N_THINK * arms) + band * 1.8 * N_TOOL * hot;
}
float engine(vec2 p, float t) {
  vec2 c = vec2(0.3, 0.04);
  vec2 q = p - c;
  float r = length(q);
  float la = atan(q.y, q.x);
  float rs = 0.12;
  vec2 bent = q * (1.0 + rs * rs * 1.8 / max(r * r, 0.0004));
  float v = mix(0.03, 0.0, step(0.5, C_LIVING)) + 0.6 * stars(bent + c, 36.0, t, 6.0, mix(0.3, 0.2, step(0.5, C_LIVING)));
  // The far side of the disk, bent by gravity into a thin ring over and under the shadow.
  float ringR = 0.15 + max(r - rs * 1.12, 0.0) * 3.2;
  float ring = disk(vec2(cos(la), sin(la)) * ringR, t);
  float ringMask = smoothstep(rs * 1.07, rs * 1.13, r) * (1.0 - smoothstep(rs * 1.5, rs * 1.95, r));
  v = max(v, ring * ringMask * (0.55 + 0.45 * abs(sin(la))) * 1.3);
  v = max(v, exp(-abs(r - rs * 1.09) * 220.0));
  v *= smoothstep(rs * 0.98, rs * 1.02, r);
  // The near side of the disk crossing in front, nearly edge-on; the approaching side is brighter.
  vec2 dq = vec2(q.x, q.y / 0.15) / 1.25;
  float front = disk(dq, t) * (0.78 + 0.32 * (-dq.x / (length(dq) + 0.001)));
  float visible = q.y < 0.0 ? 1.0 : step(rs * 1.02, r);
  v = max(v, front * visible * 1.15);
  v += 0.1 * exp(-r * 5.0) * (1.0 - smoothstep(rs * 0.98, rs * 1.02, r) * 0.0);
  float wave = rs * 1.1 + (1.0 - N_DONE) * 0.9;
  v += 0.4 * N_DONE * exp(-abs(r - wave) * 38.0) * smoothstep(rs, rs * 1.2, r);
  if (N_SEND > 0.001) {
    vec2 head = c + vec2(-0.9, 0.35) * pow(N_SEND, 1.6);
    v += smoothstep(0.0, 0.2, N_SEND) * (exp(-length(p - head) * 160.0) + 0.3 * exp(-length(p - head) * 40.0));
  }
  return clamp(v, 0.0, 1.0);
}`,
  planet: `
#define NO_WEATHER_LAYER
vec2 earthAt(vec2 ll) {
  vec2 uv = vec2(fract(ll.x / 6.2831853 + 0.5), clamp(0.5 - ll.y / 3.1415927, 0.002, 0.998));
  return texture2D(u_tex, uv).rg;
}

float engine(vec2 p, float t) {
  vec2 c = vec2(-0.12, -1.06);
  float R = 0.93;
  vec2 q = (p - c) / R;
  float d = length(q);
  float tilt = -0.32;
  float cA = cos(tilt);
  float sA = sin(tilt);
  float living = step(0.5, C_LIVING);
  float k = u_weather.x;
  float lon0 = mix(0.26, radians(C_OFFSET * 15.0), living) + (u_spin + u_seed * 7.31) * 0.012;
  vec3 L = normalize(vec3(0.72, 0.58, 0.32));
  if (living > 0.5) {
    float ls = radians((12.0 - (C_HOUR - C_OFFSET)) * 15.0) - lon0;
    vec3 sw = vec3(cos(C_DECL) * sin(ls), sin(C_DECL), cos(C_DECL) * cos(ls));
    L = vec3(sw.x, sw.y * cA - sw.z * sA, sw.y * sA + sw.z * cA);
    float lz = max(L.z, -0.42);
    vec2 lxy = L.xy / max(length(L.xy), 0.0001);
    if (length(L.xy) < 0.0001) lxy = vec2(0.6, 0.8);
    L = vec3(lxy * sqrt(1.0 - lz * lz), lz);
  }
  float v = 0.02 + 0.5 * stars(p, 30.0, t, 9.0, 0.32) * smoothstep(1.0, 1.18, d);
  float side = dot(normalize(vec3(q, 0.0001)), L);
  v += exp(-(d - 1.0) * 24.0) * step(1.0, d) * (0.3 + 0.7 * smoothstep(-0.35, 0.55, side)) * 0.92 * (1.0 + 0.3 * N_THINK + 1.1 * N_DONE);
  if (d < 1.0) {
    float nz = sqrt(1.0 - d * d);
    vec3 n = vec3(q, nz);
    float wy = q.y * cA + nz * sA;
    float wz = -q.y * sA + nz * cA;
    float lat = asin(clamp(wy, -1.0, 1.0));
    float lon = atan(q.x, wz) + lon0;
    vec3 w3 = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    vec2 jitter = (vec2(noise(w3.xz * 60.0 + w3.y * 9.0), noise(w3.zx * 60.0 - w3.y * 7.0)) - 0.5) * 0.003;
    vec2 e = earthAt(vec2(lon, lat) + jitter);
    float land = smoothstep(0.42, 0.58, e.x);
    float light = dot(n, L);
    float day = smoothstep(-0.08, 0.22, light);
    float relief = 0.55 * fbm(w3.xz * 7.0 + w3.y * 4.0) + 0.45 * fbm(w3.zx * 23.0 - w3.y * 11.0);
    float ice = smoothstep(1.12, 1.22, abs(lat));
    if (k > 0.5 && k < 1.5) ice = max(ice, smoothstep(0.88, 1.02, abs(lat)) * mix(0.55, 1.0, land));
    float arid = smoothstep(0.2, 0.32, abs(lat)) * smoothstep(0.66, 0.52, abs(lat));
    float shelf = smoothstep(0.02, 0.4, e.x) * (1.0 - land);
    float coast = (1.0 - abs(land * 2.0 - 1.0)) * 0.12;
    float ground = mix(0.05 + 0.02 * noise(w3.xz * 14.0) + 0.05 * shelf, 0.24 + 0.34 * relief * relief + 0.14 * arid, land) + coast;
    ground = mix(ground, 0.72, ice);
    float cov = k > 2.5 ? 0.16 : (k > 1.5 ? 0.1 : -0.06);
    float cn = fbm(vec2(w3.x * 2.6 + w3.y * 1.3 + t * 0.008, w3.z * 2.6 - w3.y * 2.1)) + 0.04;
    if (k > 1.5) {
      vec2 cy = vec2(w3.x - 0.25, w3.y - 0.52);
      float r = length(cy);
      float an = atan(cy.y, cy.x);
      cn = max(cn, (0.4 + 0.3 * sin(an * 2.0 - r * 16.0 + t * 0.4)) * exp(-r * (k > 2.5 ? 5.0 : 7.0)) + 0.35 * exp(-r * 9.0));
    }
    float cloud = smoothstep(0.52 - cov, 0.8 - cov, cn);
    vec3 h = normalize(L + vec3(0.0, 0.0, 1.0));
    float glint = (1.0 - land) * (1.0 - ice) * (1.0 - cloud) * pow(max(dot(n, h), 0.0), 70.0) * 0.45;
    float surface = max(ground * (1.0 - 0.3 * cloud), 0.84 * cloud) + glint;
    float lit = surface * ((0.32 + 0.68 * max(light, 0.0)) * day + 0.2 * (1.0 - day));
    float dusk = exp(-light * light * 140.0) * (1.0 - 0.6 * cloud) * 0.07;
    float night = smoothstep(0.08, -0.14, light);
    float wave = N_TOOL * exp(-pow((lon - lon0 + 1.3 - fract(t * 0.32) * 2.6) * 2.6, 2.0));
    float twinkle = 0.78 + 0.22 * sin(t * 1.3 + hash(floor(w3.xz * 90.0)) * 40.0);
    float cities = e.y * night * (1.0 - 0.75 * cloud) * twinkle * (1.25 + 0.35 * N_THINK + 0.9 * wave) + 0.18 * smoothstep(0.2, 0.9, e.y) * night * exp(-d * d * 1.5);
    float bolt = k > 2.5 ? L_FLASH * smoothstep(0.66, 0.8, cn) * smoothstep(0.78, 0.92, noise(w3.xz * 46.0 + floor(t * 7.0) * 3.1)) : 0.0;
    float rim = pow(1.0 - nz, 3.0) * (0.45 + 0.55 * smoothstep(-0.2, 0.5, light)) * (1.0 + 1.6 * N_DONE);
    float sweep = wave * (0.24 + 0.36 * land + 0.8 * smoothstep(0.15, 0.8, e.y)) * (1.0 - 0.45 * cloud);
    v = lit + dusk + cities + sweep + bolt * 0.6 + rim * 0.55 + 0.02;
  }
  vec2 dir = normalize(L.xy + vec2(0.0001));
  vec2 fp = c + dir * R;
  float fd = length(p - fp);
  float graze = mix(1.0, exp(-abs(L.z) * 3.0) * smoothstep(-0.2, 0.1, dir.y + 0.3), living);
  float flare = graze + (1.5 + graze) * N_DONE;
  v += flare * (0.9 * exp(-fd * 26.0) + 0.22 * exp(-fd * 5.0) + 0.12 * exp(-abs(p.y - fp.y) * 60.0) * exp(-abs(p.x - fp.x) * 2.0));
  if (N_SEND > 0.001) {
    float a = 1.0 - N_SEND;
    vec2 head = vec2(-1.1 + a * 2.6, 0.44 - a * 0.22);
    vec2 back = normalize(vec2(-2.6, 0.22));
    vec2 rel = p - head;
    float along = dot(rel, back);
    float across = abs(rel.x * back.y - rel.y * back.x);
    float tail = step(0.0, along) * exp(-along * 7.0) * exp(-across * 260.0 / (1.0 + max(along, 0.0) * 6.0));
    v += (exp(-length(rel) * 180.0) + 0.55 * tail) * smoothstep(0.0, 0.15, N_SEND);
  }
  return clamp(v, 0.0, 1.0);
}`,
  skyline: `
#define SNOW_V 0.42
float engine(vec2 p, float t) {
  float street = -0.3;
  float y = p.y;
  bool mirror = y < street;
  if (mirror) y = 2.0 * street - y;
  float x = p.x + (mirror ? 0.007 * sin(p.y * 140.0 + t * 2.0) : 0.0);
  float v = 0.08 + 0.34 * smoothstep(0.5, street, y);
  vec2 mp = vec2(0.36, 0.18);
  float md = length(vec2(x, y) - mp);
  v = max(v, 0.5 * smoothstep(0.13, 0.125, md) * (0.85 + 0.15 * step(0.5, fract(y * 38.0))));
  v += 0.12 * exp(-md * 4.0);
  float strike = smoothstep(0.35, 0.75, N_SEND) * (0.6 + 0.4 * step(0.3, fract(t * 9.0 + N_SEND * 4.0)));
  if (strike > 0.001) {
    float seed = floor(u_spin * 0.05);
    float bx = -0.45 + 0.5 * hash(vec2(seed, 4.0));
    float path = bx + 0.06 * (noise(vec2(y * 8.0, seed)) - 0.5) + 0.022 * (noise(vec2(y * 37.0, seed + 2.0)) - 0.5);
    float sky = smoothstep(street + 0.12, street + 0.22, y) * step(y, 0.62);
    float fy = 0.12 + 0.18 * hash(vec2(seed, 7.0));
    float arm = bx + (fy - y) * (0.45 * hash(vec2(seed, 8.0)) - 0.22) + 0.015 * (noise(vec2(y * 41.0, seed + 5.0)) - 0.5);
    float branch = step(y, fy) * smoothstep(fy - 0.2, fy - 0.05, y);
    float d = abs(x - path);
    float db = abs(x - arm - (path - bx));
    float core = exp(-d * 380.0) + 0.75 * branch * exp(-db * 520.0);
    v = max(v, strike * sky * min(1.0, 1.1 * core + 0.42 * exp(-d * 28.0)));
    v += strike * 0.3 * smoothstep(street, 0.55, y);
  }
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float w = 0.07 + 0.035 * fi;
    float bx = (x + fi * 3.7 + t * 0.002 * (fi + 1.0)) / w;
    float bid = floor(bx);
    float fx = fract(bx);
    float h = street + 0.07 + 0.05 * (2.0 - fi) + (0.42 - fi * 0.09) * pow(hash(vec2(bid, fi)), 1.2);
    float spire = step(0.8, hash(vec2(bid, fi + 9.0))) * step(abs(fx - 0.5), 0.06) * 0.08;
    float tipY = h + 0.08 * step(0.8, hash(vec2(bid, fi + 9.0)));
    float beacon = (N_TOOL * step(0.5, fract(t * 1.6 + hash(vec2(bid, fi)) * 0.5)) + N_DONE) * step(1.5, fi + step(0.8, hash(vec2(bid, fi + 9.0))) * 2.0);
    v = max(v, beacon * 0.95 * exp(-length(vec2((fx - 0.5) * w * 1.2, y - tipY - 0.006)) * 260.0));
    if (y < h + spire) {
      float tone = 0.2 - fi * 0.075;
      vec2 wc = vec2(fx * 4.0, (y - street) * (60.0 + fi * 18.0));
      vec2 wid = floor(wc);
      vec2 wf = fract(wc);
      float win = step(0.22, wf.x) * step(wf.x, 0.78) * step(0.28, wf.y) * step(wf.y, 0.78) * step(y, h - 0.01);
      float on = step(0.66, hash(wid + bid * 13.0 + fi));
      on = max(on, N_THINK * step(wid.y, mod(t * 7.0 + hash(vec2(bid, fi)) * 8.0, 34.0)) * step(0.45, hash(wid + bid * 5.0 + fi)));
      float warm = step(0.5, hash(wid + bid * 7.0));
      float flick = 0.9 + 0.1 * sin(t * 0.4 + hash(wid) * 40.0);
      float lit = win * on * flick * mix(0.62, 0.72, warm) * (0.75 + 0.12 * fi);
      float sign = step(0.7, hash(vec2(bid, 7.0 + fi))) * step(1.5, fi);
      float sy = street + 0.04 + 0.12 * hash(vec2(bid, 3.0));
      float tube = (1.0 - smoothstep(0.02, 0.05, abs(fx - 0.82))) * step(abs(y - sy - 0.07), 0.07);
      float pulse = 0.75 + 0.25 * step(0.25, fract(t * 0.25 + hash(vec2(bid, 1.0))));
      float sweep = N_DONE * exp(-abs(y - street - (1.0 - N_DONE) * 0.75) * 22.0) * win * 0.85;
      v = max(tone + lit + sweep, sign * tube * max(pulse, N_SEND) * 0.95);
      v *= 0.55 + 0.45 * step(0.04, fx) * step(fx, 0.96);
    }
  }
  vec2 rc = vec2((p.x + p.y * 0.2) * 150.0, p.y * 5.0 + t * 7.0);
  float col = floor(rc.x);
  float drop = step(0.93, hash(vec2(col, floor(rc.y + hash(vec2(col, 2.0)) * 10.0))));
  v += drop * smoothstep(0.0, 0.7, fract(rc.y)) * step(abs(fract(rc.x) - 0.5), 0.1) * 0.14;
  if (mirror) v *= 0.55 + 0.12 * sin(p.y * 360.0 + t);
  return clamp(v, 0.0, 1.0);
}`,
  sakura: `
float petal(vec2 q, float ang) {
  float c = cos(ang);
  float s = sin(ang);
  q = mat2(c, -s, s, c) * q;
  q.x *= 1.6;
  float body = smoothstep(0.52, 0.4, length(q));
  float notch = smoothstep(0.16, 0.05, length(q - vec2(0.0, 0.5)));
  return body * (1.0 - notch);
}
float blossoms(vec2 p) {
  vec2 g = p * 52.0;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5 - (vec2(hash(id), hash(id + 1.7)) - 0.5) * 0.5;
  return smoothstep(0.44, 0.2, length(f)) * (0.55 + 0.45 * hash(id + 5.0));
}
float cluster(vec2 p, float t) {
  vec2 g = p * vec2(9.0, 7.5);
  vec2 id = floor(g);
  float best = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 n = id + vec2(float(i), float(j));
      vec2 o = vec2(hash(n), hash(n + 3.7)) + 0.06 * sin(t * 0.5 + hash(n) * 9.0);
      float r = 0.35 + 0.3 * hash(n + 8.0);
      float d = length(g - n - o) / r;
      best = max(best, smoothstep(1.0, 0.75, d) * (0.6 + 0.4 * (1.0 - d)));
    }
  }
  return best;
}
float engine(vec2 p, float t) {
  float v = 0.04 + 0.09 * smoothstep(-0.5, 0.5, p.y);
  float edge = 0.19 + 0.12 * fbm(vec2(p.x * 2.0, 1.0)) + 0.06 * sin(p.x * 2.4 + 0.7);
  float reach = smoothstep(edge - 0.06, edge + 0.08, p.y);
  float blooms = cluster(p + vec2(t * 0.003, 0.0), t) * reach;
  float flowers = blossoms(p + vec2(t * 0.003, 0.0));
  float bough = edge + 0.05 + 0.035 * sin(p.x * 5.0 + 1.3) + 0.02 * fbm(vec2(p.x * 6.0, 7.0));
  float branch = smoothstep(0.009, 0.0, abs(p.y - bough)) * smoothstep(-0.9, -0.2, -abs(p.x - 0.1));
  v = mix(v, 0.95, branch * 0.9);
  v = max(v, blooms * (0.3 + 0.55 * flowers));
  for (int L = 0; L < 3; L++) {
    float fl = float(L);
    float cells = 2.6 + fl * 2.0;
    vec2 q = p * cells + vec2(t * (0.16 + fl * 0.06), t * (0.3 + fl * 0.12));
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float h = hash(id + fl * 5.0);
    float alive = step(h, 0.22 + 0.4 * u_density);
    vec2 o = (vec2(hash(id + 1.3), hash(id + 4.1)) - 0.5) * 0.4 + vec2(0.1 * sin(t * 1.1 + h * 20.0), 0.0);
    float ang = t * (0.6 + h) + h * 6.28;
    float size = 0.15 + 0.08 * hash(id + 9.0);
    float pe = petal((f - o) / size, ang) * (0.6 + 0.4 * abs(sin(ang * 1.3)));
    v = max(v, alive * pe * (0.48 + fl * 0.18));
  }
  return clamp(v, 0.0, 1.0);
}`,
  gradient: `
float engine(vec2 p, float t) {
  float a = dot(p, u_dir);
  float w = fbm(p * 0.8 + vec2(t * 0.03, -t * 0.02));
  float v = 0.5 + 0.5 * sin(a * 2.4 + w * 3.2 + t * 0.12);
  return smoothstep(0.0, 1.0, v) * 0.92 + 0.08 * w;
}`,
  nebula: `
float engine(vec2 p, float t) {
  p *= 1.7;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.035)), fbm(p + vec2(5.2, 1.3) - t * 0.03));
  vec2 r = vec2(fbm(p + 3.4 * q + vec2(1.7, 9.2) + t * 0.045), fbm(p + 3.4 * q + vec2(8.3, 2.8) - t * 0.04));
  float f = fbm(p + 3.0 * r);
  float v = f * f * 1.6 + 0.3 * length(q) * f;
  return smoothstep(0.1, 1.15, v);
}`,
  aurora: `
float darkness() {
  if (C_LIVING < 0.5) return 1.0;
  float h = C_HOUR;
  return clamp(max(smoothstep(15.5, 18.5, h), smoothstep(9.0, 6.5, h)), 0.0, 1.0);
}
float ribbonY(float x, float t, float fi) {
  float rise = 0.3 * smoothstep(1.0, -0.9, x - 0.25 * fi);
  float sway = 0.045 * N_SEND * sin(x * 5.0 - t * 4.0);
  return -0.03 + 0.12 * fi + rise + 0.055 * sin(x * 2.2 + t * 0.11 + fi * 2.1) + 0.035 * sin(x * 5.3 - t * 0.17 + fi) + 0.05 * (fbm(vec2(x * 0.9 + fi * 6.0, t * 0.03)) - 0.5) + sway;
}
float curtain(vec2 p, float t, float fi) {
  float xw = p.x + 0.05 * sin(p.y * 6.0 + t * 0.2 + fi);
  float d = p.y - ribbonY(xw, t, fi);
  float strength = 0.35 + 0.65 * smoothstep(0.28, 0.7, fbm(vec2(xw * 1.4 + fi * 9.0, t * 0.05 + fi)));
  float speed = 0.2 * (1.0 + 2.0 * N_THINK);
  float rays = 0.25 + 0.75 * pow(noise(vec2(xw * 38.0 + fi * 13.0, t * speed)), 1.6);
  float fine = 0.8 + 0.2 * noise(vec2(xw * 120.0, t * speed * 1.7));
  float reach = 0.22 + 0.22 * noise(vec2(xw * 5.0 + fi * 3.0, t * 0.08));
  float edge = exp(-abs(d) * 60.0) * (0.34 + 0.16 * fine);
  float halo = exp(-abs(d) * 11.0) * 0.16;
  float tail = step(0.0, d) * exp(-d / reach * 1.8) * (0.35 + 0.65 * rays) * fine;
  float under = step(d, 0.0) * exp(d * 70.0) * 0.35;
  float fold = N_TOOL * exp(-pow((p.x + 1.0 - 2.0 * fract(t * 0.28 + fi * 0.37)) * 6.0, 2.0));
  float spread = fi > 0.5 ? 0.6 * smoothstep(0.5, -0.2, p.x) : 1.0;
  return strength * (edge + 0.72 * tail + under + halo) * (1.0 + 1.1 * fold) * spread;
}
float aurora(vec2 p, float t) {
  float a = curtain(p, t, 0.0) + curtain(p, t, 1.0);
  return 0.82 * a * (1.0 + 0.35 * N_THINK) * (1.0 + 0.6 * N_DONE);
}
float sky(vec2 p, float t) {
  float dark = darkness();
  float v = mix(0.2 + 0.1 * smoothstep(-0.2, 0.5, p.y), 0.03 + 0.07 * smoothstep(0.55, -0.2, p.y), dark);
  float band = exp(-pow((p.y + 0.35 * p.x - 0.22) * 3.0, 2.0));
  v += dark * 0.045 * band * (0.5 + 0.5 * fbm(p * 8.0));
  v += 0.85 * stars(p, 34.0, t, 5.0, 0.26 + 0.24 * band) * smoothstep(-0.12, 0.2, p.y) * dark;
  return v + aurora(p, t) * mix(0.4, 1.0, dark);
}
float massif(float x, float c, float h, float w) { return h * pow(max(0.0, 1.0 - abs(x - c) / w), 1.15); }
float farRange(float x) { return -0.3 + 0.06 * ridge(x * 1.3 + 5.0, 4.0) + massif(x, 0.1, 0.08, 0.45); }
float nearRange(float x) {
  float m = max(max(massif(x, 0.42, 0.27, 0.4), massif(x, 0.9, 0.21, 0.34)), max(massif(x, -0.6, 0.22, 0.46), massif(x, 0.64, 0.15, 0.2)));
  return -0.36 + m + 0.04 * ridge(x * 3.4 + 2.0, 11.0) * (0.3 + m * 2.4) + 0.016 * ridge(x * 9.0 + 1.3, 5.0) * (0.2 + m * 3.0) - 0.01 * ridge(x * 23.0, 3.0);
}
float land(vec2 p, float t, float glow) {
  float n = nearRange(p.x);
  if (p.y < n) {
    float slope = nearRange(p.x + 0.003) - nearRange(p.x - 0.003);
    float gully = smoothstep(0.45, 0.75, noise(vec2(p.x * 52.0 + (n - p.y) * 30.0 * sign(slope), (n - p.y) * 5.0)));
    float line = 0.035 + 0.07 * fbm(vec2(p.x * 9.0, 4.0)) * smoothstep(-0.25, -0.1, n) + 0.025 * noise(vec2(p.x * 70.0, p.y * 30.0)) + 0.07 * gully * smoothstep(-0.27, -0.15, n);
    float lit = mix(0.35, 1.0, smoothstep(-0.002, 0.002, slope));
    float rock = smoothstep(0.62, 0.7, fbm(vec2(p.x * 28.0 + p.y * 10.0, p.y * 22.0)));
    float snow = smoothstep(-0.28, -0.21, n) * smoothstep(n - line - 0.012, n - line + 0.012, p.y) * (1.0 - 0.75 * rock);
    float rim = smoothstep(n - 0.12, n, p.y) * 0.05 * (0.5 + glow);
    float tree = -0.335 + 0.01 * noise(vec2(p.x * 30.0, 2.0));
    float tx = p.x * 110.0;
    float th = 0.02 * (0.5 + 0.5 * hash(vec2(floor(tx), 7.0)));
    if (p.y < tree + th * (1.0 - 2.0 * abs(fract(tx) - 0.5)) * step(0.25, hash(vec2(floor(tx), 8.0)))) return 0.03 + 0.03 * glow;
    return 0.075 + 0.025 * fbm(p * 12.0) + rim + snow * (0.12 + lit * 0.36 + 0.22 * glow);
  }
  float f = farRange(p.x);
  if (p.y < f) {
    float cap = smoothstep(f - 0.05, f - 0.003, p.y) * smoothstep(-0.27, -0.23, f);
    return 0.13 + 0.025 * fbm(p * 7.0) + cap * (0.12 + 0.14 * glow) + 0.05 * glow * smoothstep(f - 0.1, f, p.y);
  }
  return -1.0;
}
float engine(vec2 p, float t) {
  float lake = -0.37;
  float glow = smoothstep(0.0, 0.7, aurora(vec2(p.x, ribbonY(p.x, t, 0.0) + 0.03), t)) * darkness();
  if (p.y >= lake) {
    float l = land(p, t, glow);
    if (l >= 0.0) return clamp(l, 0.0, 1.0);
    return clamp(sky(p, t), 0.0, 1.0);
  }
  float depth = (lake - p.y) * 1.6;
  float wob = 0.0025 * sin(p.y * 170.0 + t * 1.2) * (0.3 + depth * 5.0);
  vec2 q = vec2(p.x + wob, 2.0 * lake - p.y);
  float l = land(q, t, glow);
  float r = l >= 0.0 ? l * 0.75 : sky(q, t);
  float streak = 0.85 + 0.15 * sin(p.y * 320.0 + noise(vec2(p.x * 5.0, p.y * 30.0)) * 5.0 + t * 1.4);
  float rings = N_SEND * 0.3 * exp(-abs(length((p - vec2(0.2, lake - 0.05)) * vec2(1.0, 3.2)) - (1.0 - N_SEND) * 0.8) * 45.0);
  return clamp(r * 0.7 * streak * (1.0 - depth * 0.7) + 0.025 + rings, 0.0, 1.0);
}`,
  tides: `
float engine(vec2 p, float t) {
  float n = mix(9.0, 30.0, u_density);
  float h = p.y + 0.09 * sin(p.x * 2.1 + t * 0.32) + 0.18 * (fbm(p * 1.2 + vec2(t * 0.035, 0.0)) - 0.5)
          + 0.04 * sin(p.x * 5.3 - t * 0.45);
  float k = h * n;
  float d = abs(fract(k) - 0.5);
  float line = 1.0 - smoothstep(0.05, 0.15, d);
  float band = 0.55 + 0.45 * sin(floor(k) * 0.8 + t * 0.18);
  float deep = 0.35 + 0.65 * smoothstep(0.55, -0.45, p.y);
  return clamp(line * band * deep + 0.1 * fbm(p * 2.0), 0.0, 1.0);
}`,
  starfield: `
float engine(vec2 p, float t) {
  float v = 0.2 * smoothstep(0.25, 0.8, fbm(p * 1.1 + t * 0.008));
  vec2 drift = u_dir * t * 0.015;
  float d = 0.18 + 0.6 * u_density;
  v += stars(p + drift, 7.0, t, 1.0, d);
  v += 0.8 * stars(p + drift * 2.0, 13.0, t, 11.0, d);
  v += 0.6 * stars(p + drift * 3.5, 22.0, t, 23.0, d);
  return clamp(v, 0.0, 1.0);
}`,
  embers: `
float engine(vec2 p, float t) {
  float glow = smoothstep(0.2, -0.62, p.y);
  float v = glow * (0.22 + 0.4 * fbm(vec2(p.x * 1.6, p.y * 1.1 - t * 0.22)));
  for (int L = 0; L < 3; L++) {
    float fl = float(L);
    float cells = 6.0 + fl * 5.0;
    vec2 q = p * cells;
    q.y -= t * (0.7 + fl * 0.45);
    q.x += sin(q.y * 0.55 + fl * 2.0 + t * 0.3) * 0.35;
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float h = hash(id + fl * 17.0);
    float alive = step(h, 0.2 + u_density * 0.5);
    vec2 o = (vec2(hash(id + 3.1 + fl), hash(id + 5.3 + fl)) - 0.5) * 0.6;
    float d = length(f - o);
    float flick = 0.6 + 0.4 * sin(t * 5.0 * (h + 0.3) + h * 30.0);
    float fade = smoothstep(0.6, -0.3, p.y);
    v += alive * flick * fade * (smoothstep(0.17, 0.0, d) + 0.35 * smoothstep(0.45, 0.0, d)) * (1.0 - fl * 0.22);
  }
  return clamp(v, 0.0, 1.0);
}`,
  streaks: `
float engine(vec2 p, float t) {
  vec2 dir = u_dir;
  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 q = vec2(dot(p, dir), dot(p, nrm));
  float v = 0.2 * fbm(vec2(q.x * 0.7 - t * 0.12, q.y * 3.0));
  for (int L = 0; L < 3; L++) {
    float fl = float(L);
    float rows = 12.0 + fl * 14.0;
    float row = floor(q.y * rows);
    float fy = fract(q.y * rows);
    float h = hash(vec2(row, fl * 7.0));
    float speed = (0.6 + 1.4 * h) * (1.0 + fl * 0.5);
    float x = q.x * (1.1 + fl * 0.35) - t * speed * 0.4 + h * 20.0;
    float seg = fract(x * 0.45);
    float len = 0.12 + 0.3 * hash(vec2(row, 3.0 + fl));
    float streak = smoothstep(1.0 - len, 1.0, seg) * step(seg, 0.995);
    float thick = 1.0 - smoothstep(0.08, 0.3, abs(fy - 0.5));
    float gate = step(hash(vec2(row, 9.0 + fl)), 0.25 + 0.55 * u_density);
    v += gate * streak * thick * (1.0 - fl * 0.25);
  }
  return clamp(v, 0.0, 1.0);
}`,
  wings: `
// One feather rooted at b, pointing along ang: length L, half width W. The trailing vane is wider, the
// barbs are engraved lines, the tip catches more light. Returns (coverage, value).
vec2 wFeather(vec2 p, vec2 b, float ang, float L, float W, float px) {
  vec2 dir = vec2(cos(ang), sin(ang));
  vec2 q = p - b;
  float u = dot(q, dir);
  float v = dot(q, vec2(-dir.y, dir.x)) + 0.06 * L * (u / L) * (u / L);
  float x = clamp(u / L, 0.0, 1.0);
  float w = W * sqrt(max(1.0 - x * x * x, 0.0)) * smoothstep(0.0, 0.2, x) * (v < 0.0 ? 1.0 : 0.6);
  float sd = max(abs(v) - w, max(-u, u - L));
  float cov = 1.0 - smoothstep(-px, px, sd);
  float barbs = smoothstep(0.35, 0.85, 0.5 + 0.5 * sin((abs(v) * 1.5 - u) * 560.0));
  float edge = exp(-abs(abs(v) - w) * 700.0);
  float shaft = exp(-abs(v) * 1500.0) * step(u, L * 0.96);
  return vec2(cov, (0.52 + 0.24 * barbs + 0.34 * edge + 0.25 * shaft) * (0.74 + 0.26 * x));
}

// A whole wing in its own frame (shoulder at the origin): four rows of feathers rooted along a curved
// leading edge, from the long flight feathers at the back to small coverts along the edge.
vec2 wWing(vec2 pa, float beat, float px) {
  vec2 W = vec2(0.24, 0.25);
  vec2 nrm = normalize(vec2(-W.y, W.x));
  float cov = 0.0;
  float wv = 0.0;
  for (int r = 0; r < 4; r++) {
    float fr = float(r);
    float n = r == 3 ? 14.0 : 11.0 - 1.5 * fr;
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      if (fi >= n) break;
      float k = fi / (n - 1.0);
      vec2 root = W * k * (1.0 - 0.04 * fr) + nrm * (0.05 * sin(3.14159 * k) - 0.006 * fr);
      float ang = mix(-0.95, 0.38, k) + 0.07 * beat * k;
      float len = r == 3 ? 0.07 + 0.012 * sin(fi * 2.7) : (mix(0.16, 0.46, pow(k, 0.85)) * (1.0 - 0.31 * fr) + 0.015 * sin(fi * 4.1));
      if (length(pa - root) > len + 0.04) continue;
      vec2 fe = wFeather(pa, root, ang, len, r == 3 ? 0.022 : 0.034 - 0.004 * fr, px);
      wv = mix(wv, fe.y * (0.84 + 0.05 * fr), fe.x);
      cov = max(cov, fe.x);
    }
  }
  return vec2(cov, wv);
}

float engine(vec2 p, float t) {
  float px = 1.2 / u_res.y;

  // Night sky lightening toward a horizon far below, faint stars smeared by speed.
  float v = 0.06 + 0.16 * smoothstep(0.55, -0.4, p.y) + 0.04 * fbm(p * 1.5 + vec2(t * 0.06, 0.0));
  v += 0.4 * stars(vec2(p.x * 0.35 + t * 0.02, p.y), 30.0, t, 4.0, 0.1) * smoothstep(-0.1, 0.3, p.y);

  // A floor of cloud far below, torn into long drifts by the speed, lit along its crests.
  float floorY = -0.3 + 0.025 * sin(p.x * 2.0 + t * 0.3);
  vec2 cq = vec2(p.x * 0.5 + t * 0.4, p.y * 9.0);
  float drift = fbm(cq) + 0.5 * fbm(cq * 2.3 + 4.0);
  float body = smoothstep(0.55, 0.95, drift + (floorY - p.y) * 4.0);
  float lines = smoothstep(0.5, 0.95, 0.5 + 0.5 * sin(p.y * 330.0 + drift * 7.0));
  v = mix(v, 0.12 + 0.3 * body * (0.5 + 0.5 * lines) + 0.25 * exp(-abs(drift - 0.7) * 30.0) * body, smoothstep(floorY + 0.03, floorY - 0.03, p.y));
  v += 0.22 * exp(-abs(p.y - floorY) * 50.0);

  // Wind rushing past.
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    float rows = 22.0 + fl * 18.0;
    float row = floor(p.y * rows);
    float h = hash(vec2(row, fl * 7.0 + 1.0));
    float seg = fract((p.x + t * (0.5 + 0.6 * h) * (1.0 + fl)) * (0.5 + 0.4 * h) + h * 13.0);
    float streak = smoothstep(0.0, 0.03, seg) * (1.0 - smoothstep(0.03, 0.35 + 0.3 * h, seg));
    float thick = 1.0 - smoothstep(0.05, 0.22, abs(fract(p.y * rows) - 0.5));
    v += (0.2 - 0.07 * fl) * streak * thick * step(h, 0.35 + 0.4 * u_density);
  }

  // A pair of wings beating slowly: the far one higher, smaller and dimmer, the near one in front.
  float beat = sin(t * 0.9);
  float rot = 0.09 * beat;
  mat2 R = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
  vec2 far = wWing(R * ((p - vec2(-0.06, 0.1)) / 0.8), beat, px / 0.8);
  v = mix(v, far.y * 0.5, far.x);
  vec2 near = wWing(R * (p - vec2(0.1, -0.06)), beat, px);
  v = mix(v, near.y, near.x);

  // Feathers torn loose by the wind, tumbling away behind.
  for (int f = 0; f < 6; f++) {
    float ff = float(f);
    float h = hash(vec2(ff, 3.3));
    float x = 0.75 - fract(h * 3.7 + t * (0.05 + 0.04 * h)) * 1.9;
    vec2 c = vec2(x, -0.2 + 0.55 * hash(vec2(ff, 8.1)) + 0.04 * sin(t * 0.8 + ff * 1.3));
    float ang = t * (0.6 + 0.8 * h) * (h > 0.5 ? 1.0 : -1.0) + ff;
    float len = 0.06 + 0.05 * hash(vec2(ff, 1.9));
    vec2 b = c - vec2(cos(ang), sin(ang)) * len * 0.5;
    vec2 fe = wFeather(p, b, ang, len, 0.009 + 0.006 * h, px);
    v = mix(v, fe.y, fe.x);
  }
  return clamp(v, 0.0, 1.0);
}`,
  horizon: `
float engine(vec2 p, float t) {
  float hz = -0.06;
  if (p.y < hz) {
    float z = 0.32 / (hz - p.y + 0.015);
    float x = p.x * z;
    float lx = 1.0 - smoothstep(0.0, 0.05, abs(fract(x * 1.3 + 0.5) - 0.5));
    float lz = 1.0 - smoothstep(0.0, 0.05, abs(fract(z * 0.8 - t * 0.3 + 0.5) - 0.5));
    float fog = smoothstep(19.0, 2.5, z);
    float glow = 0.4 * exp(-(hz - p.y) * 9.0);
    return clamp(max(lx, lz) * fog * 0.85 + glow + 0.05, 0.0, 1.0);
  }
  float sky = 0.08 + 0.3 * smoothstep(0.5, hz, p.y);
  vec2 sc = vec2(0.0, hz + 0.19);
  float r = length(p - sc);
  float sun = smoothstep(0.2, 0.193, r);
  float rise = clamp((p.y - hz) / 0.38, 0.0, 1.0);
  float stripe = step(0.5, fract(p.y * 26.0 + t * 0.25));
  float cut = mix(stripe, 1.0, smoothstep(0.32, 0.62, rise));
  float sunV = sun * cut * mix(0.62, 1.0, rise);
  float halo = 0.25 * exp(-r * 4.0);
  return clamp(max(sky + halo, sunV), 0.0, 1.0);
}`,
  rain: `
float engine(vec2 p, float t) {
  float cols = mix(26.0, 64.0, u_density);
  float cx = floor(p.x * cols);
  float h = hash(vec2(cx, 1.0));
  float h2 = hash(vec2(cx, 2.0));
  float speed = 0.25 + 0.6 * h;
  float y = p.y + 0.5;
  float head = fract(-t * speed * 0.22 + h2);
  float d = fract(y - head);
  float len = 0.2 + 0.45 * hash(vec2(cx, 3.0));
  float trail = 1.0 - smoothstep(0.0, len, d);
  float flick = 0.7 + 0.3 * hash(vec2(cx, floor(y * 38.0) + floor(t * 7.0)));
  float headGlow = smoothstep(0.025, 0.0, d);
  float on = step(0.12, hash(vec2(cx, 5.0)));
  return clamp((trail * 0.85 * flick + headGlow * 0.6) * on + 0.04, 0.0, 1.0);
}`,
  constellation: `
vec2 nodePos(vec2 id, float t) {
  float a = hash(id);
  float b = hash(id + 13.7);
  return id + 0.5 + 0.36 * vec2(sin(t * (0.25 + 0.35 * a) + b * 6.283), cos(t * (0.2 + 0.35 * b) + a * 6.283));
}
float engine(vec2 p, float t) {
  float cells = mix(3.5, 8.0, u_density);
  vec2 g = p * cells;
  vec2 id = floor(g);
  float v = 0.12 * smoothstep(0.3, 0.8, fbm(p * 1.4 + t * 0.015));
  vec2 pts[9];
  for (int j = 0; j < 3; j++) {
    for (int i = 0; i < 3; i++) {
      pts[j * 3 + i] = nodePos(id + vec2(float(i - 1), float(j - 1)), t);
    }
  }
  vec2 c = pts[4];
  for (int i = 0; i < 9; i++) {
    float d = length(g - pts[i]);
    float pulse = 0.75 + 0.25 * sin(t * 1.3 + hash(floor(pts[i])) * 20.0);
    v += (smoothstep(0.075, 0.0, d) * 0.95 + smoothstep(0.3, 0.0, d) * 0.12) * pulse;
    if (i != 4) {
      float L = length(pts[i] - c);
      v += (1.0 - smoothstep(0.012, 0.03, segDist(g, c, pts[i]))) * smoothstep(1.55, 0.55, L) * 0.55;
    }
  }
  float l1 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[1], pts[3]));
  float l2 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[1], pts[5]));
  float l3 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[7], pts[3]));
  float l4 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[7], pts[5]));
  v += (l1 * smoothstep(1.55, 0.55, length(pts[1] - pts[3])) + l2 * smoothstep(1.55, 0.55, length(pts[1] - pts[5]))
      + l3 * smoothstep(1.55, 0.55, length(pts[7] - pts[3])) + l4 * smoothstep(1.55, 0.55, length(pts[7] - pts[5]))) * 0.55;
  return clamp(v, 0.0, 1.0);
}`,
  marble: `
float engine(vec2 p, float t) {
  vec2 q = p * 1.35;
  float w = fbm(q * 1.2 + vec2(t * 0.02, -t * 0.015));
  float w2 = fbm(q * 2.6 - vec2(t * 0.012, 0.0) + w);
  float veins = abs(sin((q.x * 1.1 + q.y * 0.8) * 3.0 + w * 7.0 + w2 * 3.0));
  float fine = pow(1.0 - veins, 9.0);
  float thread = pow(1.0 - abs(sin((q.y - q.x * 0.4) * 5.0 + w2 * 6.0)), 16.0);
  return clamp(0.32 * w2 + fine * 0.85 + thread * 0.35, 0.0, 1.0);
}`,
  plasma: `
float engine(vec2 p, float t) {
  vec2 q = p * 2.4;
  float v = sin(q.x * 1.3 + t * 0.45) + sin(q.y * 1.7 - t * 0.38) + sin((q.x + q.y) * 1.1 + t * 0.3)
          + sin(length(q + vec2(sin(t * 0.21), cos(t * 0.27))) * 2.4 - t * 0.55);
  return 0.5 + 0.125 * v;
}`,
  hearth: `
#define SNOW_V 0.82
float engine(vec2 p, float t) {
  float X = (p.x - 0.42) / 0.85;
  float fy = (p.y + 0.5) / 0.85;
  float ax = abs(X);
  float heat = 1.0 + 0.55 * N_THINK + 0.45 * N_DONE + 0.15 * L_STREAM;
  float fl = 0.75 + 0.25 * noise(vec2(t * 3.0, 1.3));
  float gd = length(vec2(X, (fy - 0.18) * 1.2));
  float glow = exp(-gd * 2.6) * fl * heat;
  float row = floor(fy / 0.05);
  float bx = X / 0.13 + mod(row, 2.0) * 0.5;
  float my = fy / 0.05 - row;
  float v = (fract(bx) < 0.05 || my < 0.12) ? 0.05 : 0.11 + 0.04 * hash(vec2(floor(bx), row));
  v += 0.4 * glow;
  if (fy < 0.05) v = 0.12 + 0.36 * glow * (1.0 - fy * 6.0);
  if (fy > 0.58 && fy < 0.63 && ax < 0.52) v = fy > 0.62 ? 0.32 + 0.2 * glow : 0.2 + 0.25 * glow;
  float arch = 0.48 - pow(X / 0.34, 2.0) * 0.09;
  if (ax < 0.43 && fy < arch + 0.07 && fy > 0.05 && fy < 0.58) {
    if (ax >= 0.34 || fy >= arch) {
      float ang = (atan(fy - 0.2, X) + 3.2) * 5.0;
      v = 0.18 + 0.06 * hash(vec2(floor(ang), 2.0)) + 0.28 * glow;
      if (abs(fract(ang) - 0.5) > 0.46) v -= 0.06;
    } else {
      v = 0.05 + 0.14 * exp(-gd * 3.0) * fl * heat;
      float lean = L_GUST * 0.22 * (fy - 0.12) + 0.02 * sin(t * 1.7);
      float bx2 = X - lean - 0.03 * (noise(vec2(X * 5.0, fy * 3.0 - t * 2.2)) - 0.5);
      if (fy > 0.09 && fy < 0.13 && ax < 0.2) v = max(v, 0.55 + 0.2 * noise(vec2(X * 20.0, t * 3.0)));
      float fire = -1.0;
      for (int k = 0; k < 5; k++) {
        float fk = float(k);
        float cx = (fk - 2.0) * 0.07 + 0.012 * sin(t * (1.3 + fk * 0.37) + fk * 2.0);
        float hk = (0.14 + 0.15 * (1.0 - abs(fk - 2.0) * 0.5) + 0.07 * noise(vec2(fk * 7.0, t * 1.6))) * heat;
        float yy = (fy - 0.1) / hk;
        if (yy < 0.0 || yy > 1.0) continue;
        float wob = 0.05 * (noise(vec2(fk * 3.0 + yy * 2.0, yy * 3.0 - t * 2.8)) - 0.5) * (0.2 + yy);
        float w = 0.075 * pow(1.0 - yy, 0.55) + 0.004;
        fire = max(fire, (1.0 - abs(bx2 - cx - wob) / w) * (1.0 - 0.55 * yy));
      }
      fire += 0.3 * (fbm(vec2(X * 9.0, fy * 6.0 - t * 3.6)) - 0.5) * smoothstep(0.1, 0.3, fy);
      if (fire > 0.0) v = max(v, clamp(0.42 + 0.9 * fire, 0.0, 1.0));
      float l1 = abs(fy - 0.1 - 0.12 * X);
      float l2 = abs(fy - 0.1 + 0.12 * X);
      if ((l1 < 0.019 && ax < 0.19) || (l2 < 0.017 && ax < 0.17)) {
        float up = l1 < 0.019 && ax < 0.19 ? fy - 0.1 - 0.12 * X : fy - 0.1 + 0.12 * X;
        v = up > 0.011 ? 0.5 + 0.25 * noise(vec2(X * 30.0, t * 2.0)) * fl : 0.08;
      }
    }
  }
  float ember = flakeLayer(vec2(X, -fy), t, 24.0, 0.09, -0.15 * t - 0.4 * G_DRIFT, 0.03 + 0.3 * N_DONE + 0.22 * N_TOOL, 3.0, 0.8);
  if (ember > 0.5 && fy > 0.12 && fy < 0.75 && ax < 0.38) v = max(v, 0.82 + 0.15 * hash(floor(vec2(X, fy) * 24.0)));
  return clamp(v, 0.0, 1.0);
}`,
  drift: `
#define NO_WEATHER_LAYER
float range(float x, float scale, float shift, float seed) { return ridge(x * scale + shift, seed); }
float engine(vec2 p, float t) {
  float v = 0.05 + 0.07 * noise(vec2(p.x * 3.0 + t * 0.1, p.y * 4.0)) - 0.04 * N_DONE;
  float h0 = 0.12 + 0.2 * range(p.x, 0.65, 2.0, 2.0);
  float h1 = 0.0 + 0.2 * range(p.x, 1.05, 5.0, 5.0);
  float h2 = -0.14 + 0.2 * range(p.x, 1.6, 9.0, 9.0);
  if (p.y < h0) v = 0.3 - 0.45 * smoothstep(h0 - 0.05, h0 - 0.012, p.y) * 0.4 * (1.0 + 0.5 * N_DONE) + 0.04 * noise(p * 20.0);
  if (p.y < h1) v = 0.55 - 0.45 * smoothstep(h1 - 0.05, h1 - 0.012, p.y) * (1.0 + 0.5 * N_DONE) + 0.04 * noise(p * 20.0);
  else if (p.y < h1 + 0.07 && N_THINK > 0.05 && noise(vec2(p.x * 10.0 - t * 1.8, p.y * 22.0)) > 0.62) v = max(v, 0.24 * N_THINK * (1.0 - (p.y - h1) / 0.07));
  if (p.y < h2) v = 0.82 - 0.45 * smoothstep(h2 - 0.05, h2 - 0.012, p.y) * (1.0 + 0.5 * N_DONE) + 0.04 * noise(p * 20.0);
  float w = 1.2 * t + 1.6 * G_DRIFT + W_DRIFT;
  float squall = 1.0 + 1.4 * N_TOOL * exp(-pow((p.x - (1.0 - N_TOOL) * 2.0 + 1.0) * 3.0, 2.0));
  float sn = max(flakeLayer(p, t, 60.0, 0.1, w, 0.16 * squall, 0.0, 1.0), flakeLayer(p, t, 34.0, 0.16, w * 1.2, 0.1 * squall, 4.0, 1.0));
  if (sn > 0.5) v = v > 0.4 ? 0.02 : 0.28;
  return clamp(v, 0.0, 1.0);
}`,
  pines: `
#define SNOW_V 0.85
float curtainLine(float x, float t, float i) {
  float X = x * (0.9 + 0.25 * i) + i * 1.7;
  return 0.17 - 0.06 * i + 0.09 * sin(X * 1.3 + t * 0.2 + i) + 0.12 * (fbm(vec2(X * 0.8, t * 0.05 + i * 3.0)) - 0.5);
}
float curtains(vec2 p, float t, float amp) {
  float v = 0.0;
  for (int k = 0; k < 3; k++) {
    float i = float(k);
    float d = p.y - curtainLine(p.x, t, i);
    if (d < -0.012) {
      v += exp(d * 40.0) * 0.55 * (0.85 - 0.2 * i);
      continue;
    }
    float X = p.x * (0.9 + 0.25 * i) + i * 1.7;
    float cur = smoothstep(-0.012, 0.0, d) * exp(-max(d, 0.0) * (3.4 + i * 1.2) / (0.8 + 0.25 * amp));
    float rays = 0.45 + 0.55 * noise(vec2(X * 18.0 + i * 7.0, t * 0.3));
    v += (cur * rays + exp(-abs(d) * 40.0) * 0.42) * (0.85 - 0.2 * i);
  }
  return v * amp * 0.58;
}
float pinesGround(float x, float aurora) {
  return -0.2 + (1.0 - aurora) * (0.03 + 0.05 * sin(x * 2.4));
}
float steadyHash(vec2 p) {
  vec2 q = fract(p * vec2(0.6180339, 0.7548776) + vec2(0.31, 0.17));
  q += dot(q, q.yx + 3.71);
  return fract(q.x * q.y * 2.3);
}
float firWidth(float y, float ht) {
  float u = clamp(y / ht, 0.0, 1.0);
  return ht * 0.4 * (1.0 - u) * (0.5 + 0.5 * (1.0 - fract(u * 3.0))) + 0.003;
}
float fir(vec2 p, float n, float seed, float aurora) {
  float c0 = floor(p.x * n);
  float res = -1.0;
  for (int k = -1; k <= 1; k++) {
    float cell = c0 + float(k);
    float cx = (cell + 0.5) / n + (steadyHash(vec2(cell, seed)) - 0.5) * 0.45 / n;
    float ht = 0.08 + 0.1 * steadyHash(vec2(cell, seed + 2.0));
    float y = p.y - pinesGround(cx, aurora);
    float dx = abs(p.x - cx);
    if (y < -0.012 || y > ht) continue;
    if (y < 0.012) {
      if (dx < max(0.005, ht * 0.045)) res = max(res, 0.0);
      continue;
    }
    float yy = y - 0.012;
    float hh = ht - 0.012;
    if (dx > firWidth(yy, hh)) continue;
    float band = max(0.011, hh * 0.07);
    res = max(res, yy + band > hh || dx > firWidth(yy + band, hh) ? 1.0 : 0.0);
  }
  return res;
}
float engine(vec2 p, float t) {
  float aurora = step(0.35, u_density);
  float v = 0.05 + 0.08 * smoothstep(0.5, -0.2, p.y) + 0.7 * stars(p, 30.0, t, 3.0, 0.3) * smoothstep(-0.1, 0.35, p.y);
  float ribbon = 1.0 + N_TOOL * 0.75 * exp(-pow((p.x - L_TOOLX * 0.6) * 5.0, 2.0));
  float sweep = 1.0 + 0.8 * N_SEND * (0.5 + 0.5 * sin(p.x * 7.0 - t * 5.0));
  float amp = (1.0 + 0.7 * N_THINK + 0.3 * L_STREAM + 0.6 * N_DONE) * ribbon * sweep;
  float ground = pinesGround(p.x, aurora);
  if (aurora > 0.5) {
    vec2 m = vec2(p.x, 2.0 * ground - p.y);
    float sky = smoothstep(ground + 0.2, ground + 0.34, p.y > ground ? p.y : m.y);
    if (p.y > ground) {
      if (sky > 0.0) v += curtains(p, t, amp) * sky;
    } else {
      v = 0.32 + 0.06 * noise(p * 16.0);
      if (sky > 0.0) v += 0.3 * curtains(m, t, amp) * sky * (0.5 + 0.9 * N_DONE);
    }
  } else {
    v = 0.33;
    float md = length(p - vec2(0.42, 0.24));
    if (md < 0.07) v = 1.0;
    else if (md < 0.1 + 0.04 * N_THINK + 0.05 * N_SEND) v = 0.6;
    if (N_TOOL > 0.1 && length(p - vec2(-0.3, 0.3)) < 0.02 * N_TOOL) v = 1.0;
    if (p.y < ground) {
      v = 0.7;
      if (N_DONE > 0.05 && p.y < ground - 0.04 && hash(floor(p * 40.0) + floor(t * 6.0)) > 1.0 - 0.12 * N_DONE) v = 1.0;
    }
  }
  float tree = fir(p, 9.0 - 2.0 * (1.0 - aurora), 1.0 + 3.0 * (1.0 - aurora), aurora);
  if (tree >= 0.0) v = tree > 0.5 ? mix(0.62, 0.7, 1.0 - aurora) : mix(0.03, 0.0, 1.0 - aurora);
  return clamp(v, 0.0, 1.0);
}`,
  lanterns: `
#define SNOW_V 0.6
float engine(vec2 p, float t) {
  float v = 0.1 + 0.12 * exp(-(p.y + 0.5) * 2.0) + 0.05 * noise(vec2(p.x * 6.0, p.y * 6.0 + t * 0.04));
  float hill = -0.27 + 0.04 * sin(p.x * 3.0) + 0.02 * sin(p.x * 9.0);
  if (p.y < hill) {
    v = 0.04;
    vec2 cell = floor(p * 110.0);
    float h = hash(cell);
    if (h > 0.965 || (N_TOOL > 0.1 && h > 0.9 && hash(vec2(cell.x, 3.0)) < N_TOOL)) v = 0.72;
  }
  float gy = p.y - t * 0.03 * (1.0 + 0.8 * N_THINK);
  float cx = p.x + (0.015 + 0.03 * N_SEND) * sin(t * 0.7 + p.y * 8.0);
  vec2 g = vec2(cx, gy) * 7.0;
  if (hash(floor(g)) < 0.13 + 0.25 * N_DONE && p.y > hill + 0.03) {
    vec2 d = fract(g) - 0.5;
    if (abs(d.x) < 0.09 && abs(d.y) < 0.13) v = 0.96;
    else v = max(v, 0.5 * exp(-dot(d, d) * 24.0));
  }
  float yg = 0.36 - 0.09 * (1.0 - pow(p.x / 0.9, 2.0));
  if (abs(p.y - yg) < 0.004) v = 0.3;
  float bx = p.x / 0.07;
  float i = floor(bx);
  if (length(vec2((fract(bx) - 0.5) * 0.07, p.y - (yg - 0.012))) < 0.011) {
    float chase = mod(i + floor(t * 8.0), 4.0) < 0.5 ? 1.0 : 0.0;
    float idle = hash(vec2(i, floor(t * 1.5))) > 0.3 ? 1.0 : 0.0;
    v = mix(idle, chase, step(0.25, N_THINK)) > 0.5 ? 0.98 : 0.5;
  }
  return clamp(v, 0.0, 1.0);
}`,
  yule: `
#define SNOW_V 0.97
float yuleFront(float x) { return -0.29 + 0.03 * sin(x * 2.2 + 0.4) + 0.012 * sin(x * 6.1); }
float yuleBack(float x) { return -0.17 + 0.04 * sin(x * 1.9 + 1.0) + 0.015 * sin(x * 5.3); }
float yuleTree(vec2 p, vec2 base, float h, float w, float t, float seed) {
  vec2 q = p - base;
  if (q.y < -0.03 || q.y > h) return -1.0;
  if (q.y < 0.0) return abs(q.x) < w * 0.1 ? 0.05 : -1.0;
  float u = q.y / h;
  float f = fract(u * 3.0);
  float hw = w * (1.0 - u) * (0.6 + 0.4 * (1.0 - f)) + 0.003 * sin(q.y * 170.0 + seed);
  if (abs(q.x) > hw) return -1.0;
  float side = q.x / max(hw, 0.001);
  float v = 0.25 - 0.07 * smoothstep(0.1, 0.9, side) + 0.03 * (noise(q * 90.0 + seed) - 0.5);
  if (f < 0.08 && abs(side) > 0.5) v = 0.97;
  if (abs(f - (0.58 - 0.3 * side * side)) < 0.035 && f > 0.12) v = 0.75;
  vec2 bs = vec2(w * 0.3, h * 0.12);
  vec2 bc = q / bs;
  vec2 bi = floor(bc);
  float bh = hash(bi + seed);
  vec2 bd = (fract(bc) - 0.5 - (vec2(hash(bi + seed + 1.7), hash(bi + seed + 3.3)) - 0.5) * 0.4) * bs;
  if (bh > 0.42 && abs(side) < 0.82 && length(bd) < max(0.007, w * 0.071)) {
    float flash = N_TOOL * step(fract(bh * 7.0 + N_TOOL * 2.5), 0.45);
    v = length(bd - vec2(-0.0035, 0.0035)) < 0.0035 || flash > 0.3 ? 1.0 : (bh > 0.8 ? 0.75 : 0.5);
  }
  vec2 ls = vec2(w * 0.17, h * 0.075);
  vec2 li = floor(q / ls);
  float lh = hash(li + seed + 9.0);
  if (lh > 0.45 && abs(side) < 0.94 && length((fract(q / ls) - 0.5) * ls) < 0.0062) {
    float on = step(0.3, fract(lh * 13.0 + t * (0.25 + 0.5 * lh)));
    on = mix(on, step(mod(li.y - floor(t * 7.0), 4.0), 0.5), step(0.2, N_THINK));
    on = max(on, step(0.05, N_DONE));
    float tint = mod(floor(lh * 31.0), 3.0);
    v = on > 0.5 ? (tint < 0.5 ? 0.5 : tint < 1.5 ? 0.75 : 1.0) : 0.16;
  }
  return v;
}
float yuleStar(vec2 p, vec2 at, float t) {
  vec2 q = p - at;
  float r = length(q);
  float a = atan(q.x, q.y);
  float glow = 0.85 + 0.15 * sin(t * 2.0) + 0.5 * N_DONE + 0.3 * N_SEND;
  if (r < 0.024 * glow * (0.45 + 0.55 * pow(0.5 + 0.5 * cos(a * 5.0), 3.0))) return 1.0;
  float v = -1.0;
  if ((abs(q.x) < 0.0016 || abs(q.y) < 0.0016) && r < 0.045 * glow + 0.12 * N_DONE) v = 0.75;
  if (r < 0.05 + 0.3 * N_DONE && hash(floor(q * 260.0) + floor(t * 8.0)) > 0.992 - 0.04 * N_DONE) v = 0.97;
  return v;
}
float yuleHouse(vec2 p, float t) {
  float cell = floor(p.x * 5.0);
  if (hash(vec2(cell, 21.0)) < 0.4) return -1.0;
  float cx = (cell + 0.5) / 5.0 + (hash(vec2(cell, 22.0)) - 0.5) * 0.08;
  float w = 0.032 + 0.018 * hash(vec2(cell, 23.0));
  float h = 0.032 + 0.014 * hash(vec2(cell, 24.0));
  vec2 q = vec2(p.x - cx, p.y - yuleBack(cx) + 0.006);
  if (q.y < 0.0) return -1.0;
  if (q.y < h && abs(q.x) < w) {
    if (abs(q.x) < w * 0.16 && q.y < h * 0.6) return 0.5;
    vec2 wq = vec2(abs(abs(q.x) - w * 0.55), q.y - h * 0.55);
    float lit = step(0.25, hash(vec2(cell, floor(t * 0.15)))) + step(0.2, N_TOOL);
    if (wq.x < w * 0.17 && abs(wq.y) < h * 0.17) return lit > 0.5 ? 0.75 : 0.08;
    return 0.04;
  }
  if (q.y >= h && q.y - h < (w * 1.15 - abs(q.x)) * 0.75) return 0.97;
  return -1.0;
}
float yuleSleigh(vec2 p, float t) {
  float a = 1.0 - N_SEND;
  float hx = mix(-1.1, 1.1, a);
  float path = 0.283 + 0.025 * sin(p.x * 3.0);
  float v = -1.0;
  float behind = hx - p.x;
  if (behind > 0.0 && behind < 0.7 && abs(p.y - path - 0.004) < 0.006 + 0.02 * behind) {
    if (hash(floor(p * 220.0) + floor(t * 12.0)) > 0.9 + 0.12 * behind) v = behind < 0.25 ? 0.97 : 0.75;
  }
  vec2 s = (p - vec2(hx, 0.283 + 0.025 * sin(hx * 3.0))) / 0.019;
  if (s.x > -2.4 && s.x < 0.6 && s.y > 0.0 && s.y < 1.3 - 0.4 * smoothstep(-0.4, 0.6, s.x)) v = s.y > 1.05 - 0.4 * smoothstep(-0.4, 0.6, s.x) ? 0.75 : 0.5;
  if (s.y > -0.5 && s.y < -0.2 && s.x > -2.6 && s.x < 0.9) v = 0.75;
  for (int k = 0; k < 2; k++) {
    vec2 d = s - vec2(2.2 + 2.2 * float(k), 0.9);
    if (length(d * vec2(0.6, 1.4)) < 0.6) v = 0.75;
    if (length(d - vec2(0.95, 0.5)) < 0.3) v = 0.75;
    if (abs(d.x + 0.3) < 0.12 && d.y < -0.2 && d.y > -1.4) v = 0.75;
    if (abs(d.x - 0.3) < 0.12 && d.y < -0.2 && d.y > -1.4) v = 0.75;
    if (abs(d.x - 1.0 - 0.3 * (d.y - 0.7)) < 0.1 && d.y > 0.7 && d.y < 1.6) v = 0.75;
    if (k == 1 && length(d - vec2(1.28, 0.45)) < 0.2) v = 0.5;
  }
  if (abs(s.y - 0.6 - 0.1 * s.x) < 0.06 && s.x > 0.5 && s.x < 4.6) v = 0.75;
  return v;
}
float engine(vec2 p, float t) {
  float v = 0.03 + 0.1 * exp(-(p.y + 0.18) * 3.0);
  if (stars(p, 38.0, t, 4.0, 0.22) > 0.6) v = 0.97;
  vec2 m = p - vec2(-0.5, 0.27);
  if (length(m) < 0.05 && length(m - vec2(0.022, 0.012)) > 0.045) v = 1.0;
  if (N_SEND > 0.0) {
    float s = yuleSleigh(p, t);
    if (s >= 0.0) v = s;
  }
  if (p.y < yuleBack(p.x)) {
    v = 0.12 + 0.05 * noise(p * vec2(10.0, 30.0));
    float cell = floor(p.x * 16.0);
    float cx = (cell + 0.5) / 16.0;
    float ph = 0.03 + 0.03 * hash(vec2(cell, 31.0));
    float py = p.y - yuleBack(cx) + 0.02;
    if (hash(vec2(cell, 32.0)) > 0.35 && py > 0.0 && py < ph && abs(p.x - cx) < (ph - py) * 0.35) v = py > ph * 0.7 ? 0.97 : 0.22;
  }
  float house = yuleHouse(p, t);
  if (house >= 0.0) v = house;
  float g = yuleFront(p.x);
  if (p.y < g) {
    v = 0.955 + 0.045 * noise(p * vec2(8.0, 30.0));
    if (p.y > g - 0.012) v = 1.0;
  }
  vec2 tb = vec2(0.42, yuleFront(0.42) - 0.012);
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float bx = tb.x + (fk - 2.0) * 0.062 + (hash(vec2(fk, 41.0)) - 0.5) * 0.015;
    float bw = 0.017 + 0.009 * hash(vec2(fk, 42.0));
    vec2 q = vec2(p.x - bx, p.y - (yuleFront(bx) - 0.006));
    if (k != 2 && abs(q.x) < bw && q.y > 0.0 && q.y < bw * 1.4) {
      float red = step(0.45, hash(vec2(fk, 43.0)));
      v = abs(q.x) < 0.003 || abs(q.y - bw * 0.7) < 0.003 ? mix(0.5, 0.75, red) : mix(0.75, 0.5, red);
    }
  }
  float tree = yuleTree(p, tb, 0.46, 0.155, t, 0.0);
  if (tree >= 0.0) v = tree;
  float small = yuleTree(p, vec2(-0.6, yuleFront(-0.6) - 0.01), 0.24, 0.08, t, 5.0);
  if (small >= 0.0) v = small;
  float star = yuleStar(p, tb + vec2(0.0, 0.475), t);
  if (star >= 0.0) v = max(v, star);
  return clamp(v, 0.0, 1.0);
}`,
  fireworks: `
#define SNOW_V 0.55
float shell(vec2 p, vec2 at, float age, float size, float n, float kind, float tint, float seed) {
  if (age < 0.0 || age > 3.0) return 0.0;
  float life = age / 3.0;
  float r = size * 0.3 * (1.0 - exp(-age * 2.4));
  vec2 d = p - at;
  d.y += (kind > 0.5 && kind < 1.5 ? 0.075 : 0.045) * age * age;
  float k = floor(atan(d.y, d.x) / 6.2831853 * n + 0.5);
  float j = hash(vec2(k, seed));
  float sa = (k + (j - 0.5) * (kind > 1.5 ? 0.0 : 0.35)) * 6.2831853 / n;
  vec2 dir = vec2(cos(sa), sin(sa));
  float reach = r * (kind > 1.5 ? 1.0 : 0.8 + 0.2 * j);
  float along = dot(d, dir);
  float perp = abs(d.x * dir.y - d.y * dir.x);
  float v = 0.0;
  if (length(d - dir * reach) < 0.0075 * (1.0 - 0.6 * life)) v = age < 0.25 ? 1.0 : tint;
  bool willow = kind > 0.5 && kind < 1.5;
  if (perp < 0.0028 && along > reach * (willow ? 0.15 : 0.62) && along < reach) {
    if (hash(vec2(floor(along * 300.0), k + floor(age * 14.0))) > 0.3 + 0.5 * life) v = max(v, willow ? 0.75 : tint * (0.75 + 0.25 * along / reach));
  }
  if (life > 0.5) {
    vec2 g = (d - dir * reach) * 140.0;
    if (length(g) < 4.0 && hash(floor(g) + vec2(k, floor(age * 18.0))) > 0.9) v = max(v, 1.0);
  }
  return v;
}
float rocket(vec2 p, vec2 at, float a, float t, float seed) {
  vec2 rk = vec2(at.x + 0.01 * sin(a * 12.0 + seed), -0.36 + (at.y + 0.36) * a);
  if (length(p - rk) < 0.004) return 0.9;
  if (abs(p.x - rk.x) < 0.0025 && p.y < rk.y && p.y > rk.y - 0.08 && hash(floor(p * 260.0) + floor(t * 20.0)) > 0.4) return 0.75 * (1.0 - (rk.y - p.y) / 0.08);
  return 0.0;
}
float engine(vec2 p, float t) {
  float v = 0.07 + 0.2 * exp(-(p.y + 0.5) * 2.2) + 0.04 * noise(p * 4.0);
  float flash = 0.0;
  float fx = 0.0;
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float per = 15.0 + 8.0 * fk;
    float ph = t / per + fk * 0.43;
    float cyc = floor(ph);
    float age = fract(ph) * per - 0.8;
    if (hash(vec2(cyc, fk + 23.0)) < 0.3) continue;
    vec2 at = vec2((hash(vec2(cyc, fk)) - 0.5) * 1.3, 0.08 + 0.22 * hash(vec2(cyc, fk + 5.0)));
    float kind = floor(hash(vec2(cyc, fk + 11.0)) * 3.0);
    float tint = hash(vec2(cyc, fk + 13.0)) < 0.5 ? 0.75 : (hash(vec2(cyc, fk + 17.0)) < 0.5 ? 0.5 : 1.0);
    if (age < 0.0) fx = max(fx, rocket(p, at, (age + 0.8) / 0.8, t, fk));
    else {
      fx = max(fx, shell(p, at, age, 0.6 + 0.5 * hash(vec2(cyc, 9.0 + fk)), kind > 1.5 ? 36.0 : 22.0, kind, tint, cyc + fk));
      flash = max(flash, 1.0 - age / 0.35);
    }
  }
  if (N_SEND > 0.0) {
    float a = (1.0 - N_SEND) * 1.5;
    vec2 at = vec2(L_TOOLX * 0.2, 0.22);
    if (a < 0.6) fx = max(fx, rocket(p, at, a / 0.6, t, 3.0));
    else {
      fx = max(fx, shell(p, at, a - 0.6, 1.05, 30.0, 0.0, 1.0, 51.0));
      flash = max(flash, 1.0 - (a - 0.6) / 0.35);
    }
    vec2 at2 = vec2(at.x + 0.32, 0.12);
    float a2 = a - 0.35;
    if (a2 > 0.0 && a2 < 0.6) fx = max(fx, rocket(p, at2, a2 / 0.6, t, 4.0));
    if (a2 >= 0.6) fx = max(fx, shell(p, at2, a2 - 0.6, 0.6, 22.0, 1.0, 0.75, 53.0));
  }
  if (N_TOOL > 0.0) fx = max(fx, shell(p, vec2(L_TOOLX * 0.5, 0.2), (1.0 - N_TOOL) * 1.3, 0.4, 28.0, 2.0, 0.5, 61.0));
  if (N_DONE > 0.0) {
    float a = (1.0 - N_DONE) * 2.6;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      fx = max(fx, shell(p, vec2(-L_TOOLX * 0.3 + (fk - 1.0) * 0.42, 0.16 + 0.06 * fk), a - 0.18 * fk, 1.1 - 0.15 * fk, 32.0, fk == 1.0 ? 2.0 : 1.0, 0.75, 71.0 + fk));
    }
    flash = max(flash, 1.0 - a / 0.4);
  }
  v += 0.08 * clamp(flash, 0.0, 1.0);
  v = max(v + 0.6 * stars(p, 34.0, t, 2.0, 0.25) * (1.0 - step(0.01, fx)), fx);
  float col = floor(p.x * 14.0 + 40.0);
  float roof = -0.36 + 0.09 * hash(vec2(col, 4.0)) + (hash(vec2(col, 9.0)) > 0.7 ? 0.06 : 0.0);
  if (p.y < roof) {
    v = 0.03 + 0.05 * clamp(flash, 0.0, 1.0);
    if (hash(floor(p * 70.0)) > 0.92) v = 0.6;
    if (p.y > roof - 0.004) v = max(v, 0.25 + 0.5 * clamp(flash, 0.0, 1.0));
  }
  if (p.y < -0.36) v = 0.02;
  return clamp(v, 0.0, 1.0);
}`,
  cabin: `
#define SNOW_V 0.3
float pine(vec2 p, float base, float n, float seed) {
  float cell = floor(p.x * n);
  float cx = (cell + 0.5) / n + (hash(vec2(cell, seed)) - 0.5) * 0.4 / n;
  float ht = 0.07 + 0.1 * hash(vec2(cell, seed + 2.0));
  if (p.y < base || p.y > base + ht) return -1.0;
  float w = (base + ht - p.y) * 0.36;
  float dx = abs(p.x - cx);
  if (dx > w) return -1.0;
  return fract((p.y - base) / ht * 5.0) < 0.14 && dx > w * 0.35 ? 1.0 : 0.0;
}
float engine(vec2 p, float t) {
  float v = 0.04 + 0.05 * noise(vec2(p.x * 3.0, p.y * 4.0)) + 0.06 * smoothstep(0.1, 0.5, p.y);
  float ridgeLine = -0.03 + 0.12 * ridge(p.x * 1.2 + 3.0, 3.0);
  if (p.y < ridgeLine) v = 0.22 + 0.04 * noise(p * 20.0);
  float ground = -0.2 + 0.025 * sin(p.x * 3.0);
  if (p.y < ground) v = 0.06 + 0.04 * noise(p * 12.0);
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float tree = pine(p, mix(-0.08, -0.21, fk), mix(6.0, 9.0, fk), mix(2.0, 7.0, fk));
    if (tree >= 0.0) {
      v = tree > 0.5 ? 0.08 : mix(0.55, 0.85, fk);
      if (N_SEND > 0.05 && noise(vec2(p.x * 45.0, p.y * 45.0 - t * 5.0)) > 1.0 - 0.3 * N_SEND) v = 0.04;
    }
  }
  float cx = 0.38;
  float cb = -0.205;
  float hw = 0.1;
  float ax = abs(p.x - cx);
  if (ax < hw && p.y > cb && p.y < cb + 0.085) {
    v = 0.86;
    if (abs(p.x - cx + 0.035) < 0.02 && p.y > cb + 0.03 && p.y < cb + 0.06) {
      float lit = clamp(N_THINK * 1.2 + 0.1, 0.0, 1.0) * (N_TOOL > 0.2 ? 0.55 + 0.45 * sin(t * 40.0) : 1.0);
      v = lit > 0.4 ? 0.02 : 0.55;
    }
    if (abs(p.x - cx - 0.045) < 0.016 && p.y < cb + 0.055) v = 0.7;
  }
  float roof = cb + 0.085 + (hw + 0.02 - ax) * 0.55;
  if (ax < hw + 0.02 && p.y >= cb + 0.085 && p.y < roof) v = p.y > roof - 0.013 ? 0.03 : 0.72;
  if (p.x > cx + 0.04 && p.x < cx + 0.065 && p.y > cb + 0.1 && p.y < cb + 0.17) v = 0.85;
  if (N_DONE > 0.03 && p.y > cb + 0.17) {
    float sy = p.y - (cb + 0.17);
    float sx = p.x - (cx + 0.052) - 0.035 * sin(sy * 16.0 - t * 2.0) * min(1.0, sy * 6.0);
    if (abs(sx) < 0.01 + sy * 0.08 && sy < 0.32 * N_DONE + 0.04 && noise(vec2(p.x * 26.0, p.y * 26.0 - t * 2.5)) > 0.35) v = max(v, 0.5 * N_DONE);
  }
  return clamp(v, 0.0, 1.0);
}`,
  svg: `
float engine(vec2 p, float t) {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 c = texture2D(u_tex, uv).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}`
};
var FIELD = `
#ifndef SNOW_V
#define SNOW_V 0.9
#endif

#ifndef RAIN_V
#define RAIN_V 0.5
#endif

float rainfall(vec2 p, float t, float heavy) {
  float slant = 0.18 + 0.25 * u_weather.z + 0.6 * L_GUST;
  float rx = p.x + p.y * slant;
  float v = 0.0;
  for (int i = 0; i < 2; i++) {
    float fl = float(i);
    float gx = rx * mix(44.0, 72.0, fl);
    float ix = floor(gx);
    float r = hash(vec2(ix, fl * 9.0 + 1.0));
    float yy = fract(p.y * mix(1.7, 2.4, fl) + t * mix(1.4, 2.1, fl) + r * 7.0);
    float len = 0.1 + 0.12 * hash(vec2(ix, 5.0));
    float on = step(r, 0.3 * heavy) * step(abs(fract(gx) - 0.5), mix(0.07, 0.05, fl)) * step(yy, len);
    v = max(v, on * mix(1.0, 0.7, fl) * (1.0 - yy / len * 0.6));
  }
  return v;
}

float snowfall(vec2 p, float t, float dens) {
  float w = W_DRIFT + 1.6 * G_DRIFT;
  float a = flakeLayer(p, t, 26.0, 0.1, w * 1.4, dens * 0.35, 5.0, 1.0);
  float b = flakeLayer(p, t, 44.0, 0.06, w, dens * 0.35, 0.0, 0.9) * 0.85;
  float c = flakeLayer(p, t, 70.0, 0.035, w * 0.6, dens * 0.25, 11.0, 0.75) * 0.6;
  return max(a, max(b, c));
}

float weatherLayer(float v, vec2 p, float t) {
#ifdef NO_WEATHER_LAYER
  return v;
#endif
  float k = u_weather.x;
  if (k < 0.5) return v;
  if (k < 1.5) return max(v, SNOW_V * snowfall(p, t, u_weather.y));
  v = max(v, RAIN_V * rainfall(p, t, k > 2.5 ? 1.7 : 1.0));
  return k > 2.5 ? v + 0.38 * L_FLASH : v;
}

vec2 reactWarp(float id, float s, vec2 p, float t) {
  if (s < 0.001) return p;
  if (abs(id - 1.0) < 0.5) return p - vec2(s * 0.05 * (0.4 + noise(p * 3.0 + t)), 0.0);
  if (abs(id - 3.0) < 0.5) {
    vec2 d = p - vec2(0.0, -0.5);
    float r = length(d) + 0.0001;
    return p + d / r * sin(r * 40.0 - (1.0 - s) * 30.0) * 0.006 * s;
  }
  if (abs(id - 8.0) < 0.5) return p * (1.0 - 0.025 * s * (0.5 + 0.5 * sin(t * 1.6)));
  return p;
}

float reactLight(float id, float s, vec2 p, float v, float t) {
  if (s < 0.001) return v;
  if (abs(id - 2.0) < 0.5) return v * (1.0 + 0.25 * s);
  if (abs(id - 4.0) < 0.5) return v + s * 0.35 * exp(-length(p - vec2(0.0, 0.3)) * 4.0);
  if (abs(id - 5.0) < 0.5) return v + s * 0.35 * exp(-pow((p.x + p.y * 0.4 + 1.2 - (1.0 - s) * 2.6) * 14.0, 2.0));
  if (abs(id - 6.0) < 0.5) return max(v, step(0.985, hash(floor(p * 90.0) + floor(t * 12.0))) * s);
  if (abs(id - 7.0) < 0.5) return v + 0.2 * s * (1.0 - v);
  if (abs(id - 9.0) < 0.5) return v * (1.0 - 0.12 * s * noise(vec2(t * 9.0, 0.0)));
  if (abs(id - 10.0) < 0.5) return v + s * 0.25 * exp(-pow((p.y + 0.5 - (1.0 - s) * 1.2) * 12.0, 2.0));
  return v;
}

// One click ring: x, y and z = age in seconds. Returns the wave at p; dir is the outward direction.
float clickRing(vec2 p, vec3 c, out vec2 dir) {
  vec2 d = p - c.xy;
  float r = length(d) + 0.0001;
  dir = d / r;
  float life = clamp(1.0 - c.z / ${CLICK_LIFE.toFixed(1)}, 0.0, 1.0);
  float x = (r - c.z * 0.3) * 20.0;
  return exp(-x * x) * sin(x * 3.0) * life * life / (1.0 + r * 4.0);
}

// The pointer reaction. Every mode only moves where the scene is sampled (p) and nudges its value
// by a bounded amount; the caller clamps the value to 0..1 before the intensity, so no mode can
// make any pixel brighter than the scene's own brightest colour. Strength z fades to zero when the
// pointer rests, and click rings die on their own clock, so a still cursor changes nothing.
void interact(inout vec2 p, inout float lift) {
  if (u_pmode < -0.5) return;
  vec2 d = p - u_pointer.xy;
  float r2 = dot(d, d);
  float s = u_pointer.z;
  if (u_pmode < 0.5) {
    float pull = exp(-r2 * 16.0) * s;
    p -= d * pull * 0.32;
    lift += pull * 0.05;
  } else if (u_pmode < 1.5) {
    float r = sqrt(r2);
    float wake = sin(r * 46.0 - u_time * 5.0) * exp(-r * 4.5) * s;
    p += d / (r + 0.0001) * wake * 0.02;
    lift += wake * 0.14;
    vec2 k;
    float a = clickRing(p, u_click0, k); p += k * a * 0.03; lift += a * 0.2;
    a = clickRing(p, u_click1, k); p += k * a * 0.03; lift += a * 0.2;
    a = clickRing(p, u_click2, k); p += k * a * 0.03; lift += a * 0.2;
    a = clickRing(p, u_click3, k); p += k * a * 0.03; lift += a * 0.2;
  } else if (u_pmode < 2.5) {
    float g = exp(-r2 * 9.0) * s;
    float ang = g * 1.3;
    float cs = cos(ang);
    float sn = sin(ang);
    p += mat2(cs, sn, -sn, cs) * d * (1.0 + g * 0.6) - d;
    lift -= exp(-r2 * 55.0) * s * 0.3;
  } else if (u_pmode < 3.5) {
    float r = sqrt(r2);
    float push = exp(-r2 * 9.0) * s;
    p -= d / (r + 0.05) * push * 0.17;
    float cell = hash(floor(p * 70.0) + floor(u_time * 6.0));
    lift += (cell - 0.5) * push * 0.2;
    vec2 k;
    float a = clickRing(p, u_click0, k); p -= k * a * 0.08;
    a = clickRing(p, u_click1, k); p -= k * a * 0.08;
    a = clickRing(p, u_click2, k); p -= k * a * 0.08;
    a = clickRing(p, u_click3, k); p -= k * a * 0.08;
  } else {
    float g = exp(-r2 * 3.2) * s;
    float gust = 0.55 + 0.9 * noise(p * 4.0 + u_pvel * 0.3 + u_time * 0.6);
    float swirl = (noise(p * 7.0 - u_time * 0.4) - 0.5) * 2.0;
    p -= (u_pvel + vec2(-u_pvel.y, u_pvel.x) * swirl * 0.5) * g * gust * 0.11;
  }
}

float field(vec2 sp) {
  vec2 p = (sp - 0.5 * u_res) / u_res.y;
  float lift = 0.0;
  interact(p, lift);
  p /= u_scale;
  float t = u_time + u_seed * 7.31;
  vec2 q = reactWarp(u_react.x, L_SEND, p, t);
  q = reactWarp(u_react.y, L_THINK, q, t);
  q = reactWarp(u_react.z, L_TOOL, q, t);
  q = reactWarp(u_react.w, L_DONE, q, t);
  float v = engine(q, t);
  v = reactLight(u_react.x, L_SEND, p, v, t);
  v = reactLight(u_react.y, L_THINK, p, v, t);
  v = reactLight(u_react.z, L_TOOL, p, v, t);
  v = reactLight(u_react.w, L_DONE, p, v, t);
  v = clamp(weatherLayer(v, p, t) + lift, 0.0, 1.0);
  return (u_invert > 0.5 ? 1.0 - v : v) * u_intensity;
}
`;
var FINISH_MAIN = {
  none: `
void main() { gl_FragColor = vec4(ramp(field(gl_FragCoord.xy)), 1.0); }`,
  grain: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float g = hash(fc + floor(u_time * 8.0) * 17.0) - 0.5;
  gl_FragColor = vec4(ramp(field(fc)) + g * 0.07, 1.0);
}`,
  pixel: `
void main() { gl_FragColor = vec4(ramp(field(gl_FragCoord.xy)), 1.0); }`,
  dither: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float t = field(fc);
  float levels = max(u_levels, 2.0);
  float th = u_pattern < 0.5 ? bayer4(fc) : (u_pattern < 1.5 ? bayer8(fc) : (u_pattern < 2.5 ? ign(fc) : bayer2s(fc)));
  float q = floor(t * (levels - 1.0) + th);
  gl_FragColor = vec4(ramp(q / (levels - 1.0)), 1.0);
}`,
  scanlines: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float s = sin(fc.y * 3.14159 / u_cell);
  gl_FragColor = vec4(ramp(field(fc)) * (0.8 + 0.2 * s * s), 1.0);
}`,
  halftone: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  mat2 rot = mat2(0.7071, 0.7071, -0.7071, 0.7071);
  mat2 back = mat2(0.7071, -0.7071, 0.7071, 0.7071);
  vec2 rp = rot * fc;
  vec2 cid = floor(rp / u_cell);
  vec2 local = rp - (cid + 0.5) * u_cell;
  float t = field(back * ((cid + 0.5) * u_cell));
  float level = smoothstep(0.12, 0.95, t / max(u_intensity, 0.001));
  float r = sqrt(level) * u_cell * 0.7;
  float m = 1.0 - smoothstep(r - 0.7, r + 0.7, length(local));
  gl_FragColor = vec4(mix(u_c0, ramp(mix(0.35, 1.0, level)), m), 1.0);
}`,
  braille: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cs = vec2(u_cell * 0.6, u_cell);
  vec2 cid = floor(fc / cs);
  vec2 local = (fc - cid * cs) / cs;
  vec2 sub = floor(local * vec2(2.0, 4.0));
  vec2 dotPx = (fract(local * vec2(2.0, 4.0)) - 0.5) * vec2(cs.x * 0.5, cs.y * 0.25);
  float t = field(cid * cs + (sub + 0.5) / vec2(2.0, 4.0) * cs);
  float level = t / max(u_intensity, 0.001);
  float on = step(bayer8(vec2(sub.x + cid.x * 2.0, sub.y + cid.y * 4.0)) * 0.92 + 0.04, level);
  float radius = 0.34 * min(cs.x * 0.5, cs.y * 0.25);
  float m = on * (1.0 - smoothstep(radius - 0.6, radius + 0.6, length(dotPx)));
  gl_FragColor = vec4(mix(u_c0, ramp(mix(0.45, 1.0, t)), m), 1.0);
}`,
  crt: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cc = fc / u_res - 0.5;
  vec2 bent = (cc * (1.0 + 0.05 * dot(cc, cc)) + 0.5) * u_res;
  float split = 1.4;
  vec3 col = vec3(ramp(field(bent + vec2(split, 0.0))).r, ramp(field(bent)).g, ramp(field(bent - vec2(split, 0.0))).b);
  float s = sin(fc.y * 3.14159 / u_cell);
  float m = mod(fc.x, 3.0);
  vec3 mask = vec3(m < 1.0 ? 1.0 : 0.84, m >= 1.0 && m < 2.0 ? 1.0 : 0.84, m >= 2.0 ? 1.0 : 0.84);
  float vignette = 1.0 - 0.35 * smoothstep(0.35, 0.75, length(cc));
  gl_FragColor = vec4(col * (0.78 + 0.22 * s * s) * mask * vignette, 1.0);
}`,
  glitch: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float cycle = floor(u_time / 5.0);
  float phase = fract(u_time / 5.0);
  float active = step(0.46, phase) * step(phase, 0.58);
  float band = floor(fc.y / (u_res.y / (7.0 + 9.0 * hash(vec2(cycle, 2.0)))));
  float hit = active * step(0.62, hash(vec2(band, cycle)));
  float shift = (hash(vec2(band, cycle + 4.0)) - 0.5) * u_res.x * 0.06 * hit;
  vec2 at = fc + vec2(shift, 0.0);
  float split = 3.0 * hit;
  vec3 col = hit > 0.5
    ? vec3(ramp(field(at + vec2(split, 0.0))).r, ramp(field(at)).g, ramp(field(at - vec2(split, 0.0))).b)
    : ramp(field(at));
  float blocks = active * step(0.97, hash(floor(fc / 8.0) + cycle));
  gl_FragColor = vec4(mix(col, ramp(1.0 - field(at)), blocks), 1.0);
}`,
  ascii: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cs = vec2(u_cell * 0.62, u_cell);
  vec2 cid = floor(fc / cs);
  vec2 local = (fc - cid * cs) / cs;
  float t = field((cid + 0.5) * cs);
  float level = clamp(t / max(u_intensity, 0.001), 0.0, 0.999);
  float g = floor(level * u_glyphCount);
  float m = texture2D(u_glyphs, vec2((g + local.x) / u_glyphCount, 1.0 - local.y)).a;
  gl_FragColor = vec4(mix(u_c0, ramp(mix(0.45, 1.0, t)), m), 1.0);
}`
};
function fragmentSource(engine2, finish) {
  const e = ENGINE_SRC[engine2] ? engine2 : "nebula";
  const f = FINISH_MAIN[finish] ? finish : "none";
  return COMMON + ENGINE_SRC[e] + FIELD + FINISH_MAIN[f];
}
function finishSizing(finish) {
  if (finish === "dither" || finish === "pixel") return "pixel";
  if (["halftone", "ascii", "braille", "scanlines", "crt"].includes(finish)) return "cell";
  return "smooth";
}

// desktop-src/renderer.js
var GLYPHS = " .:-=+*xo#%@";
function hexToRgb(hex) {
  const h = String(hex || "#000000").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}
function svgDataUrl(svg) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function svgLooksSafe(svg) {
  return typeof svg === "string" && svg.length <= 131072 && !/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg);
}
function cssFallback(scene) {
  const stops = scene && scene.colors || ["#101014", "#202030"];
  const angle = Math.round(scene && scene.direction || 0) + 90;
  return `linear-gradient(${angle}deg, ${stops.join(", ")})`;
}
function buildGlyphAtlas() {
  const cellW = 40;
  const cellH = 64;
  const canvas = document.createElement("canvas");
  canvas.width = cellW * GLYPHS.length;
  canvas.height = cellH;
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = "#ffffff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `600 ${Math.round(cellH * 0.78)}px "JetBrains Mono", ui-monospace, monospace`;
  for (let i = 0; i < GLYPHS.length; i++) g.fillText(GLYPHS[i], cellW * i + cellW / 2, cellH * 0.54);
  return canvas;
}
var SceneRenderer = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = null;
    this.programs = /* @__PURE__ */ new Map();
    this.lost = false;
    this.svgImage = null;
    this.svgCanvas = null;
    this.size = { w: 1, h: 1, scale: 1 };
    this.pointer = [0, 0, 0];
    this.mode = -1;
    this.pvel = [0, 0];
    this.clicks = new Float32Array(CLICK_SLOTS * 3).fill(0);
    for (let i = 0; i < CLICK_SLOTS; i++) this.clicks[i * 3 + 2] = 99;
    this.life = new Float32Array(8);
    this.clock = new Float32Array([12, 0, 0, 0]);
    this.weather = new Float32Array(4);
    this.react = new Float32Array(4);
    this.drift = new Float32Array(2);
    this.gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power"
    });
    if (!this.gl) return;
    const gl = this.gl;
    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    this.onLost = (event) => {
      event.preventDefault();
      this.lost = true;
      this.programs.clear();
    };
    canvas.addEventListener("webglcontextlost", this.onLost);
  }
  get ok() {
    return Boolean(this.gl) && !this.lost;
  }
  program(engine2, finish) {
    const key = `${engine2}:${finish}`;
    if (this.programs.has(key)) return this.programs.get(key);
    const gl = this.gl;
    const compile2 = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        throw new Error(`aether shader ${key}: ${log}`);
      }
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, compile2(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(p, compile2(gl.FRAGMENT_SHADER, fragmentSource(engine2, finish)));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`aether link ${key}: ${gl.getProgramInfoLog(p)}`);
    const names = [
      "u_res",
      "u_time",
      "u_c0",
      "u_c1",
      "u_c2",
      "u_c3",
      "u_c4",
      "u_n",
      "u_scale",
      "u_intensity",
      "u_density",
      "u_seed",
      "u_dir",
      "u_cell",
      "u_levels",
      "u_pattern",
      "u_glyphs",
      "u_glyphCount",
      "u_tex",
      "u_invert",
      "u_pointer",
      "u_pmode",
      "u_pvel",
      "u_click0",
      "u_click1",
      "u_click2",
      "u_click3",
      "u_life",
      "u_life2",
      "u_clock",
      "u_weather",
      "u_react",
      "u_spin",
      "u_drift"
    ];
    const loc = {};
    for (const n of names) loc[n] = gl.getUniformLocation(p, n);
    const entry = { program: p, loc, pos: gl.getAttribLocation(p, "a_pos") };
    this.programs.set(key, entry);
    return entry;
  }
  texture(source, flip) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, Boolean(flip));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    return tex;
  }
  setScene(scene) {
    this.scene = scene;
    if (!this.ok) return;
    const finish = scene.finish && scene.finish.style || "none";
    this.entry = this.program(scene.engine, finish);
    if (finish === "ascii" && !this.glyphTex) this.glyphTex = this.texture(buildGlyphAtlas(), false);
    if (scene.engine === "svg") this.loadSvg(scene.svg);
    if (scene.engine === "planet" && !this.earthTex) this.earthTex = this.earthTexture();
  }
  earthTexture() {
    const gl = this.gl;
    const { width, height, data } = earthPixels();
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  loadSvg(svg) {
    if (!svgLooksSafe(svg)) return;
    const img = new Image();
    img.decoding = "async";
    img.src = svgDataUrl(svg);
    this.svgImage = img;
    if (!this.svgCanvas) this.svgCanvas = document.createElement("canvas");
  }
  // cssW/cssH: the size the canvas is shown at. quality scales the 'smooth' finishes.
  resize(cssW, cssH, quality = 0.5) {
    const scene = this.scene;
    const finish = scene && scene.finish && scene.finish.style || "none";
    const cell = Math.max(1, scene && scene.finish && scene.finish.pixel || 1);
    const mode = finishSizing(finish);
    const scale = mode === "pixel" ? 1 / cell : mode === "cell" ? 1 : quality;
    const w = Math.max(1, Math.round(cssW * scale));
    const h = Math.max(1, Math.round(cssH * scale));
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    this.size = { w, h, scale, mode };
    return this.size;
  }
  draw(time, spin = time) {
    if (!this.ok || !this.entry || !this.scene) return false;
    const gl = this.gl;
    const { program, loc, pos } = this.entry;
    const scene = this.scene;
    const finish = scene.finish || {};
    const colors = (scene.colors || []).slice(0, 5);
    while (colors.length < 2) colors.push(colors[0] || "#000000");
    const rgb = colors.map(hexToRgb);
    const levels = finish.levels && finish.levels >= 2 ? finish.levels : colors.length;
    const rad = (scene.direction || 0) * Math.PI / 180;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(loc.u_res, this.canvas.width, this.canvas.height);
    gl.uniform1f(loc.u_time, time);
    gl.uniform1f(loc.u_spin, spin);
    for (let i = 0; i < 5; i++) {
      const c2 = rgb[Math.min(i, rgb.length - 1)];
      gl.uniform3f(loc[`u_c${i}`], c2[0], c2[1], c2[2]);
    }
    gl.uniform1f(loc.u_n, rgb.length);
    gl.uniform1f(loc.u_scale, scene.scale || 1);
    gl.uniform1f(loc.u_intensity, scene.intensity == null ? 0.8 : scene.intensity);
    gl.uniform1f(loc.u_density, scene.density == null ? 0.5 : scene.density);
    gl.uniform1f(loc.u_seed, scene.seed || 0);
    gl.uniform2f(loc.u_dir, Math.cos(rad), Math.sin(rad));
    gl.uniform1f(loc.u_cell, Math.max(1, (finish.pixel || 1) * (this.size.mode === "cell" ? this.size.scale : 1)));
    gl.uniform1f(loc.u_levels, levels);
    gl.uniform1f(loc.u_pattern, { bayer8: 1, noise: 2, bayer2: 3 }[finish.pattern] || 0);
    gl.uniform1f(loc.u_invert, scene.invert ? 1 : 0);
    gl.uniform3f(loc.u_pointer, this.pointer[0], this.pointer[1], this.pointer[2]);
    gl.uniform1f(loc.u_pmode, this.mode);
    gl.uniform2f(loc.u_pvel, this.pvel[0], this.pvel[1]);
    const k = this.clicks;
    gl.uniform3f(loc.u_click0, k[0], k[1], k[2]);
    gl.uniform3f(loc.u_click1, k[3], k[4], k[5]);
    gl.uniform3f(loc.u_click2, k[6], k[7], k[8]);
    gl.uniform3f(loc.u_click3, k[9], k[10], k[11]);
    const l = this.life;
    gl.uniform4f(loc.u_life, l[0], l[1], l[2], l[3]);
    gl.uniform4f(loc.u_life2, l[4], l[5], l[6], l[7]);
    const c = this.clock;
    gl.uniform4f(loc.u_clock, c[0], c[1], c[2], c[3]);
    const w = this.weather;
    gl.uniform4f(loc.u_weather, w[0], w[1], w[2], w[3]);
    gl.uniform2f(loc.u_drift, this.drift[0], this.drift[1]);
    const r = this.react;
    gl.uniform4f(loc.u_react, r[0], r[1], r[2], r[3]);
    if (this.glyphTex && loc.u_glyphs) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.glyphTex);
      gl.uniform1i(loc.u_glyphs, 0);
      gl.uniform1f(loc.u_glyphCount, GLYPHS.length);
    }
    if (scene.engine === "planet" && this.earthTex && loc.u_tex) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.earthTex);
      gl.uniform1i(loc.u_tex, 1);
    }
    if (scene.engine === "svg" && loc.u_tex) {
      if (!this.rasterizeSvg()) return false;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.svgTex);
      gl.uniform1i(loc.u_tex, 1);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  }
  // An SVG scene with a finish is drawn into a 2D canvas each frame (the browser advances its CSS
  // animation), then uploaded as a texture the finish reads brightness from.
  rasterizeSvg() {
    const img = this.svgImage;
    if (!img || !img.complete || !img.naturalWidth) return false;
    const c = this.svgCanvas;
    if (c.width !== this.canvas.width) c.width = this.canvas.width;
    if (c.height !== this.canvas.height) c.height = this.canvas.height;
    const g = c.getContext("2d");
    const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    const gl = this.gl;
    if (this.svgTex) gl.deleteTexture(this.svgTex);
    this.svgTex = this.texture(c, true);
    return true;
  }
  /** Pointer position in CSS pixels of the canvas box (cssW x cssH), and its strength 0..1. */
  setPointer(x, y, strength, cssW, cssH) {
    const h = Math.max(1, cssH);
    this.pointer = [(x - cssW / 2) / h, (cssH - y - cssH / 2) / h, strength];
  }
  /** The pointer mode (see pointer.js; -1 is off) and the pointer's velocity in field units per second. */
  setInteraction(mode, vx, vy) {
    this.mode = mode;
    this.pvel[0] = vx;
    this.pvel[1] = vy;
  }
  /** One click ring slot: where it landed (CSS pixels) and its age in seconds (99 = none). */
  setClick(slot, x, y, age, cssW, cssH) {
    const h = Math.max(1, cssH);
    const i = slot * 3;
    this.clicks[i] = (x - cssW / 2) / h;
    this.clicks[i + 1] = (cssH - y - cssH / 2) / h;
    this.clicks[i + 2] = age;
  }
  setLife(v, toolX) {
    const l = this.life;
    l[0] = v.send;
    l[1] = v.think;
    l[2] = v.tool;
    l[3] = v.done;
    l[4] = v.stream;
    l[5] = v.gust;
    l[6] = v.flash;
    l[7] = toolX;
  }
  setClock(hour, declination, offset, living) {
    const c = this.clock;
    c[0] = hour;
    c[1] = declination;
    c[2] = offset;
    c[3] = living ? 1 : 0;
  }
  setWeather(kind, density, wind) {
    const w = this.weather;
    w[0] = kind;
    w[1] = density;
    w[2] = wind;
  }
  setDrift(wind, gust) {
    this.drift[0] = wind;
    this.drift[1] = gust;
  }
  setReactions(send, think, tool, done) {
    const r = this.react;
    r[0] = send;
    r[1] = think;
    r[2] = tool;
    r[3] = done;
  }
  dispose() {
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    const gl = this.gl;
    if (!gl) return;
    for (const { program } of this.programs.values()) gl.deleteProgram(program);
    this.programs.clear();
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    this.gl = null;
  }
};

// desktop-src/loop.js
function makeLoop(paint, fps, pauseWhenUnfocused) {
  if (typeof sdk.createBudgetedLoop === "function") {
    return sdk.createBudgetedLoop(paint, { fps, pauseWhenUnfocused });
  }
  let raf = 0;
  let last = 0;
  let dead = false;
  const tick = (now) => {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden || now - last < 1e3 / fps) return;
    last = now;
    paint(now);
  };
  raf = requestAnimationFrame(tick);
  return { dispose: () => {
    dead = true;
    cancelAnimationFrame(raf);
  }, isDormant: () => false, wake: () => {
  } };
}

// desktop-src/names.js
var ACCENT_NAME = /^(.+)-accent-([0-9a-f]{6})$/;
function accentParts(name) {
  const match = ACCENT_NAME.exec(typeof name === "string" ? name : "");
  return match ? { base: match[1], hex: `#${match[2]}` } : null;
}
function slugIn(catalog, name) {
  if (typeof name !== "string" || !name || !catalog) return "";
  if (catalog[name]) return name;
  const parts2 = accentParts(name);
  return parts2 && catalog[parts2.base] ? parts2.base : "";
}
function sameTheme(name, wanted) {
  if (!name || !wanted) return false;
  if (name === wanted) return true;
  const parts2 = accentParts(name);
  return Boolean(parts2) && parts2.base === wanted;
}

// desktop-src/presets.generated.js
var PRESETS = [
  {
    "slug": "aether-olympus",
    "label": "Olympus",
    "description": "A temple above the clouds, its roof lifted on the light of an engraved sun, in Nous blue and gold",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-olympus",
      "label": "Olympus",
      "description": "A temple above the clouds, its roof lifted on the light of an engraved sun, in Nous blue and gold",
      "colors": {
        "background": "#0000f2",
        "foreground": "#ffffff",
        "card": "#002bf4",
        "cardForeground": "#ffffff",
        "muted": "#033cf6",
        "mutedForeground": "#b6d0ff",
        "popover": "#0138f5",
        "popoverForeground": "#ffffff",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#124ce5",
        "secondaryForeground": "#fff5dc",
        "accent": "#023dea",
        "accentForeground": "#ffffff",
        "border": "#144ff8",
        "input": "#225dfa",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#ffd463",
        "destructive": "#ff9a8f",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#0000ba",
        "sidebarBorder": "#144ff8",
        "userBubble": "#0b47e7",
        "userBubbleBorder": "#507bce"
      },
      "darkColors": {
        "background": "#0000f2",
        "foreground": "#ffffff",
        "card": "#002bf4",
        "cardForeground": "#ffffff",
        "muted": "#033cf6",
        "mutedForeground": "#b6d0ff",
        "popover": "#0138f5",
        "popoverForeground": "#ffffff",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#124ce5",
        "secondaryForeground": "#fff5dc",
        "accent": "#023dea",
        "accentForeground": "#ffffff",
        "border": "#144ff8",
        "input": "#225dfa",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#ffd463",
        "destructive": "#ff9a8f",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#0000ba",
        "sidebarBorder": "#144ff8",
        "userBubble": "#0b47e7",
        "userBubbleBorder": "#507bce"
      },
      "terminal": {
        "foreground": "#ffffff",
        "cursor": "#ffcd42",
        "red": "#ff9a8f",
        "brightRed": "#ff9a8f",
        "green": "#74c976",
        "brightGreen": "#87c487",
        "yellow": "#e4ac49",
        "brightYellow": "#d9af6b",
        "blue": "#82b9ff",
        "brightBlue": "#83b9fd",
        "magenta": "#c8a5ff",
        "brightMagenta": "#c7a7fa",
        "cyan": "#3bc7d1",
        "brightCyan": "#7ad4db",
        "black": "#306afc",
        "brightBlack": "#6696ff",
        "white": "#b6d0ff",
        "brightWhite": "#ffffff"
      },
      "darkTerminal": {
        "foreground": "#ffffff",
        "cursor": "#ffcd42",
        "red": "#ff9a8f",
        "brightRed": "#ff9a8f",
        "green": "#74c976",
        "brightGreen": "#87c487",
        "yellow": "#e4ac49",
        "brightYellow": "#d9af6b",
        "blue": "#82b9ff",
        "brightBlue": "#83b9fd",
        "magenta": "#c8a5ff",
        "brightMagenta": "#c7a7fa",
        "cyan": "#3bc7d1",
        "brightCyan": "#7ad4db",
        "black": "#306afc",
        "brightBlack": "#6696ff",
        "white": "#b6d0ff",
        "brightWhite": "#ffffff"
      }
    },
    "scene": {
      "engine": "temple",
      "colors": [
        "#000091",
        "#0000f2",
        "#7d8bff",
        "#f2f2f2",
        "#ffcd42"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 1,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.18
      }
    },
    "order": 0
  },
  {
    "slug": "aether-cyanotype",
    "label": "Cyanotype",
    "description": "Nous blue ink stippled through paper, drifting like a print still developing",
    "appearance": "light",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-cyanotype",
      "label": "Cyanotype",
      "description": "Nous blue ink stippled through paper, drifting like a print still developing",
      "colors": {
        "background": "#f2f2f2",
        "foreground": "#000091",
        "card": "#e9ecf0",
        "cardForeground": "#000091",
        "muted": "#d8dfeb",
        "mutedForeground": "#3c60ae",
        "popover": "#eceef1",
        "popoverForeground": "#000091",
        "primary": "#0000f2",
        "primaryForeground": "#ffffff",
        "secondary": "#d7e1f6",
        "secondaryForeground": "#0000a6",
        "accent": "#e2e8f4",
        "accentForeground": "#000091",
        "border": "#cdd6e8",
        "input": "#c2cee5",
        "ring": "#0000f2",
        "midground": "#0000f2",
        "midgroundForeground": "#ffffff",
        "composerRing": "#0000e6",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f7f7f7",
        "sidebarBorder": "#cdd6e8",
        "userBubble": "#d1def6",
        "userBubbleBorder": "#acc6f9"
      },
      "darkColors": {
        "background": "#f2f2f2",
        "foreground": "#000091",
        "card": "#e9ecf0",
        "cardForeground": "#000091",
        "muted": "#d8dfeb",
        "mutedForeground": "#3c60ae",
        "popover": "#eceef1",
        "popoverForeground": "#000091",
        "primary": "#0000f2",
        "primaryForeground": "#ffffff",
        "secondary": "#d7e1f6",
        "secondaryForeground": "#0000a6",
        "accent": "#e2e8f4",
        "accentForeground": "#000091",
        "border": "#cdd6e8",
        "input": "#c2cee5",
        "ring": "#0000f2",
        "midground": "#0000f2",
        "midgroundForeground": "#ffffff",
        "composerRing": "#0000e6",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f7f7f7",
        "sidebarBorder": "#cdd6e8",
        "userBubble": "#d1def6",
        "userBubbleBorder": "#acc6f9"
      },
      "terminal": {
        "foreground": "#000091",
        "cursor": "#0000f2",
        "red": "#ca3935",
        "brightRed": "#b64e46",
        "green": "#287f2f",
        "brightGreen": "#417b43",
        "yellow": "#936600",
        "brightYellow": "#8e6821",
        "blue": "#266fc5",
        "brightBlue": "#3e70b0",
        "magenta": "#8558c1",
        "brightMagenta": "#7f5fad",
        "cyan": "#007b83",
        "brightCyan": "#107a81",
        "black": "#acbdde",
        "brightBlack": "#708cc5",
        "white": "#3c60ae",
        "brightWhite": "#000091"
      },
      "darkTerminal": {
        "foreground": "#000091",
        "cursor": "#0000f2",
        "red": "#ca3935",
        "brightRed": "#b64e46",
        "green": "#287f2f",
        "brightGreen": "#417b43",
        "yellow": "#936600",
        "brightYellow": "#8e6821",
        "blue": "#266fc5",
        "brightBlue": "#3e70b0",
        "magenta": "#8558c1",
        "brightMagenta": "#7f5fad",
        "cyan": "#007b83",
        "brightCyan": "#107a81",
        "black": "#acbdde",
        "brightBlack": "#708cc5",
        "white": "#3c60ae",
        "brightWhite": "#000091"
      }
    },
    "scene": {
      "engine": "nebula",
      "colors": [
        "#f2f2f2",
        "#cdd0f7",
        "#6a71f2",
        "#0000f2",
        "#000091"
      ],
      "speed": 0.5,
      "scale": 1.25,
      "intensity": 0.7,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.55,
        "focus": 0.25
      }
    },
    "order": 1
  },
  {
    "slug": "aether-aether",
    "label": "Aether",
    "description": "An aurora arcing over snowy peaks, mirrored in a still mountain lake",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-aether",
      "label": "Aether",
      "description": "An aurora arcing over snowy peaks, mirrored in a still mountain lake",
      "colors": {
        "background": "#03060f",
        "foreground": "#edf2e9",
        "card": "#090e18",
        "cardForeground": "#edf2e9",
        "muted": "#10161f",
        "mutedForeground": "#8c9292",
        "popover": "#0e141d",
        "popoverForeground": "#edf2e9",
        "primary": "#5ef0b4",
        "primaryForeground": "#161616",
        "secondary": "#0c1f23",
        "secondaryForeground": "#d4f2dd",
        "accent": "#08161c",
        "accentForeground": "#edf2e9",
        "border": "#1c212a",
        "input": "#262c34",
        "ring": "#5ef0b4",
        "midground": "#5ef0b4",
        "midgroundForeground": "#161616",
        "composerRing": "#77f1ba",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#020309",
        "sidebarBorder": "#1c212a",
        "userBubble": "#151c36",
        "userBubbleBorder": "#27305a"
      },
      "darkColors": {
        "background": "#03060f",
        "foreground": "#edf2e9",
        "card": "#090e18",
        "cardForeground": "#edf2e9",
        "muted": "#10161f",
        "mutedForeground": "#8c9292",
        "popover": "#0e141d",
        "popoverForeground": "#edf2e9",
        "primary": "#5ef0b4",
        "primaryForeground": "#161616",
        "secondary": "#0c1f23",
        "secondaryForeground": "#d4f2dd",
        "accent": "#08161c",
        "accentForeground": "#edf2e9",
        "border": "#1c212a",
        "input": "#262c34",
        "ring": "#5ef0b4",
        "midground": "#5ef0b4",
        "midgroundForeground": "#161616",
        "composerRing": "#77f1ba",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#020309",
        "sidebarBorder": "#1c212a",
        "userBubble": "#151c36",
        "userBubbleBorder": "#27305a"
      },
      "terminal": {
        "foreground": "#edf2e9",
        "cursor": "#5ef0b4",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#30363e",
        "brightBlack": "#5d6368",
        "white": "#8c9292",
        "brightWhite": "#edf2e9"
      },
      "darkTerminal": {
        "foreground": "#edf2e9",
        "cursor": "#5ef0b4",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#30363e",
        "brightBlack": "#5d6368",
        "white": "#8c9292",
        "brightWhite": "#edf2e9"
      }
    },
    "scene": {
      "engine": "aurora",
      "colors": [
        "#03060f",
        "#0b2340",
        "#1f7a6e",
        "#5ef0b4",
        "#d8fff0"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.58,
        "focus": 0.2
      }
    },
    "order": 2
  },
  {
    "slug": "aether-alpenglow",
    "label": "Alpenglow",
    "description": "Ranges fading into a violet dusk, valley fog drifting between them",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-alpenglow",
      "label": "Alpenglow",
      "description": "Ranges fading into a violet dusk, valley fog drifting between them",
      "colors": {
        "background": "#1a1033",
        "foreground": "#f5ede4",
        "card": "#221a3b",
        "cardForeground": "#f5ede4",
        "muted": "#2a2142",
        "mutedForeground": "#9d96a1",
        "popover": "#281f40",
        "popoverForeground": "#f5ede4",
        "primary": "#ff9a6b",
        "primaryForeground": "#161616",
        "secondary": "#34233e",
        "secondaryForeground": "#f9dbca",
        "accent": "#2a1c3a",
        "accentForeground": "#f5ede4",
        "border": "#352d4c",
        "input": "#3e3754",
        "ring": "#ff9a6b",
        "midground": "#ff9a6b",
        "midgroundForeground": "#161616",
        "composerRing": "#ffa57a",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#110925",
        "sidebarBorder": "#352d4c",
        "userBubble": "#3f334a",
        "userBubbleBorder": "#62515b"
      },
      "darkColors": {
        "background": "#1a1033",
        "foreground": "#f5ede4",
        "card": "#221a3b",
        "cardForeground": "#f5ede4",
        "muted": "#2a2142",
        "mutedForeground": "#9d96a1",
        "popover": "#281f40",
        "popoverForeground": "#f5ede4",
        "primary": "#ff9a6b",
        "primaryForeground": "#161616",
        "secondary": "#34233e",
        "secondaryForeground": "#f9dbca",
        "accent": "#2a1c3a",
        "accentForeground": "#f5ede4",
        "border": "#352d4c",
        "input": "#3e3754",
        "ring": "#ff9a6b",
        "midground": "#ff9a6b",
        "midgroundForeground": "#161616",
        "composerRing": "#ffa57a",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#110925",
        "sidebarBorder": "#352d4c",
        "userBubble": "#3f334a",
        "userBubbleBorder": "#62515b"
      },
      "terminal": {
        "foreground": "#f5ede4",
        "cursor": "#ff9a6b",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#48415d",
        "brightBlack": "#726b7f",
        "white": "#9d96a1",
        "brightWhite": "#f5ede4"
      },
      "darkTerminal": {
        "foreground": "#f5ede4",
        "cursor": "#ff9a6b",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#48415d",
        "brightBlack": "#726b7f",
        "white": "#9d96a1",
        "brightWhite": "#f5ede4"
      }
    },
    "scene": {
      "engine": "summit",
      "colors": [
        "#1a1033",
        "#3d1f4f",
        "#8a3b5c",
        "#e0795a",
        "#ffd29a"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 3,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.56,
        "focus": 0.18
      }
    },
    "order": 3
  },
  {
    "slug": "aether-event-horizon",
    "label": "Event Horizon",
    "description": "A black hole wearing its own light: the disk bent into a burning ring",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-event-horizon",
      "label": "Event Horizon",
      "description": "A black hole wearing its own light: the disk bent into a burning ring",
      "colors": {
        "background": "#000000",
        "foreground": "#f5eee3",
        "card": "#000000",
        "cardForeground": "#f5eee3",
        "muted": "#020202",
        "mutedForeground": "#86827c",
        "popover": "#020101",
        "popoverForeground": "#f5eee3",
        "primary": "#ffb347",
        "primaryForeground": "#161616",
        "secondary": "#090401",
        "secondaryForeground": "#f8e2c5",
        "accent": "#020100",
        "accentForeground": "#f5eee3",
        "border": "#0a0a09",
        "input": "#151412",
        "ring": "#ffb347",
        "midground": "#ffb347",
        "midgroundForeground": "#161616",
        "composerRing": "#febb60",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#000000",
        "sidebarBorder": "#0a0a09",
        "userBubble": "#160c02",
        "userBubbleBorder": "#3d280a"
      },
      "darkColors": {
        "background": "#000000",
        "foreground": "#f5eee3",
        "card": "#000000",
        "cardForeground": "#f5eee3",
        "muted": "#020202",
        "mutedForeground": "#86827c",
        "popover": "#020101",
        "popoverForeground": "#f5eee3",
        "primary": "#ffb347",
        "primaryForeground": "#161616",
        "secondary": "#090401",
        "secondaryForeground": "#f8e2c5",
        "accent": "#020100",
        "accentForeground": "#f5eee3",
        "border": "#0a0a09",
        "input": "#151412",
        "ring": "#ffb347",
        "midground": "#ffb347",
        "midgroundForeground": "#161616",
        "composerRing": "#febb60",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#000000",
        "sidebarBorder": "#0a0a09",
        "userBubble": "#160c02",
        "userBubbleBorder": "#3d280a"
      },
      "terminal": {
        "foreground": "#f5eee3",
        "cursor": "#ffb347",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#201f1d",
        "brightBlack": "#5b5954",
        "white": "#86827c",
        "brightWhite": "#f5eee3"
      },
      "darkTerminal": {
        "foreground": "#f5eee3",
        "cursor": "#ffb347",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#201f1d",
        "brightBlack": "#5b5954",
        "white": "#86827c",
        "brightWhite": "#f5eee3"
      }
    },
    "scene": {
      "engine": "blackhole",
      "colors": [
        "#000000",
        "#2a1606",
        "#a8551a",
        "#ffb347",
        "#fff3d6"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "noise"
      },
      "glass": {
        "tint": 0.56,
        "focus": 0.18
      }
    },
    "order": 4
  },
  {
    "slug": "aether-earthrise",
    "label": "Earthrise",
    "description": "Dawn breaking over the edge of the world, city lights on the night side",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-earthrise",
      "label": "Earthrise",
      "description": "Dawn breaking over the edge of the world, city lights on the night side",
      "colors": {
        "background": "#01030a",
        "foreground": "#edefed",
        "card": "#050913",
        "cardForeground": "#edefed",
        "muted": "#0b111a",
        "mutedForeground": "#898e92",
        "popover": "#090f18",
        "popoverForeground": "#edefed",
        "primary": "#7cc4ff",
        "primaryForeground": "#161616",
        "secondary": "#091625",
        "secondaryForeground": "#d5e6f2",
        "accent": "#050e1b",
        "accentForeground": "#edefed",
        "border": "#161c26",
        "input": "#212630",
        "ring": "#7cc4ff",
        "midground": "#7cc4ff",
        "midgroundForeground": "#161616",
        "composerRing": "#8bcafd",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#010206",
        "sidebarBorder": "#161c26",
        "userBubble": "#0f2032",
        "userBubbleBorder": "#223c56"
      },
      "darkColors": {
        "background": "#01030a",
        "foreground": "#edefed",
        "card": "#050913",
        "cardForeground": "#edefed",
        "muted": "#0b111a",
        "mutedForeground": "#898e92",
        "popover": "#090f18",
        "popoverForeground": "#edefed",
        "primary": "#7cc4ff",
        "primaryForeground": "#161616",
        "secondary": "#091625",
        "secondaryForeground": "#d5e6f2",
        "accent": "#050e1b",
        "accentForeground": "#edefed",
        "border": "#161c26",
        "input": "#212630",
        "ring": "#7cc4ff",
        "midground": "#7cc4ff",
        "midgroundForeground": "#161616",
        "composerRing": "#8bcafd",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#010206",
        "sidebarBorder": "#161c26",
        "userBubble": "#0f2032",
        "userBubbleBorder": "#223c56"
      },
      "terminal": {
        "foreground": "#edefed",
        "cursor": "#7cc4ff",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#2b313a",
        "brightBlack": "#595f65",
        "white": "#898e92",
        "brightWhite": "#edefed"
      },
      "darkTerminal": {
        "foreground": "#edefed",
        "cursor": "#7cc4ff",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#2b313a",
        "brightBlack": "#595f65",
        "white": "#898e92",
        "brightWhite": "#edefed"
      }
    },
    "scene": {
      "engine": "planet",
      "colors": [
        "#01030a",
        "#06173a",
        "#1f5fa8",
        "#7cc4ff",
        "#f2fbff"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.58,
        "focus": 0.18
      }
    },
    "order": 5
  },
  {
    "slug": "aether-selene",
    "label": "Selene",
    "description": "A full moon laying a road of light across a quiet night sea",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-selene",
      "label": "Selene",
      "description": "A full moon laying a road of light across a quiet night sea",
      "colors": {
        "background": "#030712",
        "foreground": "#efefeb",
        "card": "#09101b",
        "cardForeground": "#efefeb",
        "muted": "#111722",
        "mutedForeground": "#8e9195",
        "popover": "#0f1520",
        "popoverForeground": "#efefeb",
        "primary": "#9db8e0",
        "primaryForeground": "#161616",
        "secondary": "#121b2a",
        "secondaryForeground": "#dde3e9",
        "accent": "#0b1321",
        "accentForeground": "#efefeb",
        "border": "#1c232d",
        "input": "#262d37",
        "ring": "#9db8e0",
        "midground": "#9db8e0",
        "midgroundForeground": "#161616",
        "composerRing": "#a7bfe2",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#02040b",
        "sidebarBorder": "#1c232d",
        "userBubble": "#1a2435",
        "userBubbleBorder": "#313e53"
      },
      "darkColors": {
        "background": "#030712",
        "foreground": "#efefeb",
        "card": "#09101b",
        "cardForeground": "#efefeb",
        "muted": "#111722",
        "mutedForeground": "#8e9195",
        "popover": "#0f1520",
        "popoverForeground": "#efefeb",
        "primary": "#9db8e0",
        "primaryForeground": "#161616",
        "secondary": "#121b2a",
        "secondaryForeground": "#dde3e9",
        "accent": "#0b1321",
        "accentForeground": "#efefeb",
        "border": "#1c232d",
        "input": "#262d37",
        "ring": "#9db8e0",
        "midground": "#9db8e0",
        "midgroundForeground": "#161616",
        "composerRing": "#a7bfe2",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#02040b",
        "sidebarBorder": "#1c232d",
        "userBubble": "#1a2435",
        "userBubbleBorder": "#313e53"
      },
      "terminal": {
        "foreground": "#efefeb",
        "cursor": "#9db8e0",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#313741",
        "brightBlack": "#5e636b",
        "white": "#8e9195",
        "brightWhite": "#efefeb"
      },
      "darkTerminal": {
        "foreground": "#efefeb",
        "cursor": "#9db8e0",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#313741",
        "brightBlack": "#5e636b",
        "white": "#8e9195",
        "brightWhite": "#efefeb"
      }
    },
    "scene": {
      "engine": "moonsea",
      "colors": [
        "#030712",
        "#0c1a33",
        "#2d4b7a",
        "#9db8e0",
        "#f4f7ff"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.59,
        "focus": 0.18
      }
    },
    "order": 6
  },
  {
    "slug": "aether-mirage",
    "label": "Mirage",
    "description": "Golden-hour dunes, sand streaming off their crests in the wind",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-mirage",
      "label": "Mirage",
      "description": "Golden-hour dunes, sand streaming off their crests in the wind",
      "colors": {
        "background": "#2a0f1e",
        "foreground": "#f4ede4",
        "card": "#331826",
        "cardForeground": "#f4ede4",
        "muted": "#3a202d",
        "mutedForeground": "#a69596",
        "popover": "#381e2b",
        "popoverForeground": "#f4ede4",
        "primary": "#f0a35c",
        "primaryForeground": "#161616",
        "secondary": "#422128",
        "secondaryForeground": "#f4ddc7",
        "accent": "#391b25",
        "accentForeground": "#f4ede4",
        "border": "#452b37",
        "input": "#4f3540",
        "ring": "#f0a35c",
        "midground": "#f0a35c",
        "midgroundForeground": "#161616",
        "composerRing": "#f1ac6e",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#1e0914",
        "sidebarBorder": "#452b37",
        "userBubble": "#4d292c",
        "userBubbleBorder": "#6b4037"
      },
      "darkColors": {
        "background": "#2a0f1e",
        "foreground": "#f4ede4",
        "card": "#331826",
        "cardForeground": "#f4ede4",
        "muted": "#3a202d",
        "mutedForeground": "#a69596",
        "popover": "#381e2b",
        "popoverForeground": "#f4ede4",
        "primary": "#f0a35c",
        "primaryForeground": "#161616",
        "secondary": "#422128",
        "secondaryForeground": "#f4ddc7",
        "accent": "#391b25",
        "accentForeground": "#f4ede4",
        "border": "#452b37",
        "input": "#4f3540",
        "ring": "#f0a35c",
        "midground": "#f0a35c",
        "midgroundForeground": "#161616",
        "composerRing": "#f1ac6e",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#1e0914",
        "sidebarBorder": "#452b37",
        "userBubble": "#4d292c",
        "userBubbleBorder": "#6b4037"
      },
      "terminal": {
        "foreground": "#f4ede4",
        "cursor": "#f0a35c",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#583f49",
        "brightBlack": "#7f6a70",
        "white": "#a69596",
        "brightWhite": "#f4ede4"
      },
      "darkTerminal": {
        "foreground": "#f4ede4",
        "cursor": "#f0a35c",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#583f49",
        "brightBlack": "#7f6a70",
        "white": "#a69596",
        "brightWhite": "#f4ede4"
      }
    },
    "scene": {
      "engine": "dunes",
      "colors": [
        "#2a0f1e",
        "#6b2a2f",
        "#c4623a",
        "#f0a35c",
        "#ffe2a8"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 3,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.18
      }
    },
    "order": 7
  },
  {
    "slug": "aether-above-the-clouds",
    "label": "Above the Clouds",
    "description": "A sea of cloud at first light, seen from the window seat",
    "appearance": "light",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-above-the-clouds",
      "label": "Above the Clouds",
      "description": "A sea of cloud at first light, seen from the window seat",
      "colors": {
        "background": "#fff6ea",
        "foreground": "#1d2347",
        "card": "#f7efe5",
        "cardForeground": "#1d2347",
        "muted": "#e8e1db",
        "mutedForeground": "#60647a",
        "popover": "#faf1e7",
        "popoverForeground": "#1d2347",
        "primary": "#3d4a9e",
        "primaryForeground": "#ffffff",
        "secondary": "#e9e4e4",
        "secondaryForeground": "#242b59",
        "accent": "#f2ebe6",
        "accentForeground": "#1d2347",
        "border": "#ded8d4",
        "input": "#d4cfcd",
        "ring": "#3d4a9e",
        "midground": "#3d4a9e",
        "midgroundForeground": "#ffffff",
        "composerRing": "#394593",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#fff9f1",
        "sidebarBorder": "#ded8d4",
        "userBubble": "#e5e1e2",
        "userBubbleBorder": "#c8c9d9"
      },
      "darkColors": {
        "background": "#fff6ea",
        "foreground": "#1d2347",
        "card": "#f7efe5",
        "cardForeground": "#1d2347",
        "muted": "#e8e1db",
        "mutedForeground": "#60647a",
        "popover": "#faf1e7",
        "popoverForeground": "#1d2347",
        "primary": "#3d4a9e",
        "primaryForeground": "#ffffff",
        "secondary": "#e9e4e4",
        "secondaryForeground": "#242b59",
        "accent": "#f2ebe6",
        "accentForeground": "#1d2347",
        "border": "#ded8d4",
        "input": "#d4cfcd",
        "ring": "#3d4a9e",
        "midground": "#3d4a9e",
        "midgroundForeground": "#ffffff",
        "composerRing": "#394593",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#fff9f1",
        "sidebarBorder": "#ded8d4",
        "userBubble": "#e5e1e2",
        "userBubbleBorder": "#c8c9d9"
      },
      "terminal": {
        "foreground": "#1d2347",
        "cursor": "#3d4a9e",
        "red": "#ce3d38",
        "brightRed": "#b95149",
        "green": "#2c8233",
        "brightGreen": "#447e46",
        "yellow": "#976900",
        "brightYellow": "#926b25",
        "blue": "#2a72c9",
        "brightBlue": "#4173b3",
        "magenta": "#895bc4",
        "brightMagenta": "#8262b0",
        "cyan": "#007e86",
        "brightCyan": "#177e85",
        "black": "#c0bdc0",
        "brightBlack": "#8e8e9c",
        "white": "#60647a",
        "brightWhite": "#1d2347"
      },
      "darkTerminal": {
        "foreground": "#1d2347",
        "cursor": "#3d4a9e",
        "red": "#ce3d38",
        "brightRed": "#b95149",
        "green": "#2c8233",
        "brightGreen": "#447e46",
        "yellow": "#976900",
        "brightYellow": "#926b25",
        "blue": "#2a72c9",
        "brightBlue": "#4173b3",
        "magenta": "#895bc4",
        "brightMagenta": "#8262b0",
        "cyan": "#007e86",
        "brightCyan": "#177e85",
        "black": "#c0bdc0",
        "brightBlack": "#8e8e9c",
        "white": "#60647a",
        "brightWhite": "#1d2347"
      }
    },
    "scene": {
      "engine": "clouds",
      "colors": [
        "#fff6ea",
        "#f6d9b8",
        "#e3a88a",
        "#9097cc",
        "#3d4a86"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 0.8,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": true,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "noise"
      },
      "glass": {
        "tint": 0.5,
        "focus": 0.25
      }
    },
    "order": 8
  },
  {
    "slug": "aether-after-hours",
    "label": "After Hours",
    "description": "A neon city in the rain, its windows doubled in the wet street",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-after-hours",
      "label": "After Hours",
      "description": "A neon city in the rain, its windows doubled in the wet street",
      "colors": {
        "background": "#07040f",
        "foreground": "#f7e9e8",
        "card": "#0f0b18",
        "cardForeground": "#f7e9e8",
        "muted": "#17121f",
        "mutedForeground": "#958b92",
        "popover": "#15101d",
        "popoverForeground": "#f7e9e8",
        "primary": "#ff3fa4",
        "primaryForeground": "#161616",
        "secondary": "#230c21",
        "secondaryForeground": "#fec9d9",
        "accent": "#18091a",
        "accentForeground": "#f7e9e8",
        "border": "#231e2a",
        "input": "#2d2834",
        "ring": "#ff3fa4",
        "midground": "#ff3fa4",
        "midgroundForeground": "#161616",
        "composerRing": "#ff5cac",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#040209",
        "sidebarBorder": "#231e2a",
        "userBubble": "#1d2a37",
        "userBubbleBorder": "#304e5a"
      },
      "darkColors": {
        "background": "#07040f",
        "foreground": "#f7e9e8",
        "card": "#0f0b18",
        "cardForeground": "#f7e9e8",
        "muted": "#17121f",
        "mutedForeground": "#958b92",
        "popover": "#15101d",
        "popoverForeground": "#f7e9e8",
        "primary": "#ff3fa4",
        "primaryForeground": "#161616",
        "secondary": "#230c21",
        "secondaryForeground": "#fec9d9",
        "accent": "#18091a",
        "accentForeground": "#f7e9e8",
        "border": "#231e2a",
        "input": "#2d2834",
        "ring": "#ff3fa4",
        "midground": "#ff3fa4",
        "midgroundForeground": "#161616",
        "composerRing": "#ff5cac",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#040209",
        "sidebarBorder": "#231e2a",
        "userBubble": "#1d2a37",
        "userBubbleBorder": "#304e5a"
      },
      "terminal": {
        "foreground": "#f7e9e8",
        "cursor": "#ff3fa4",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#38323e",
        "brightBlack": "#665e67",
        "white": "#958b92",
        "brightWhite": "#f7e9e8"
      },
      "darkTerminal": {
        "foreground": "#f7e9e8",
        "cursor": "#ff3fa4",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#38323e",
        "brightBlack": "#665e67",
        "white": "#958b92",
        "brightWhite": "#f7e9e8"
      },
      "typography": {
        "fontSans": '"Space Grotesk", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
        "fontUrl": "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap"
      }
    },
    "scene": {
      "engine": "skyline",
      "colors": [
        "#07040f",
        "#1c0f33",
        "#7b1e6b",
        "#ff3fa4",
        "#7df9ff"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "scanlines",
        "pixel": 3,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.55,
        "focus": 0.18
      }
    },
    "order": 9
  },
  {
    "slug": "aether-hanami",
    "label": "Hanami",
    "description": "Cherry boughs overhead and petals drifting down through spring light",
    "appearance": "light",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-hanami",
      "label": "Hanami",
      "description": "Cherry boughs overhead and petals drifting down through spring light",
      "colors": {
        "background": "#fff6f8",
        "foreground": "#3a1626",
        "card": "#f9eef1",
        "cardForeground": "#3a1626",
        "muted": "#ecdfe3",
        "mutedForeground": "#7a5d68",
        "popover": "#fbf1f3",
        "popoverForeground": "#3a1626",
        "primary": "#c4456f",
        "primaryForeground": "#ffffff",
        "secondary": "#fbe5e9",
        "secondaryForeground": "#562035",
        "accent": "#fdecef",
        "accentForeground": "#3a1626",
        "border": "#e4d5d9",
        "input": "#dbccd0",
        "ring": "#c4456f",
        "midground": "#c4456f",
        "midgroundForeground": "#ffffff",
        "composerRing": "#b23f66",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#fff9fa",
        "sidebarBorder": "#e4d5d9",
        "userBubble": "#fae1e7",
        "userBubbleBorder": "#f4c9d3"
      },
      "darkColors": {
        "background": "#fff6f8",
        "foreground": "#3a1626",
        "card": "#f9eef1",
        "cardForeground": "#3a1626",
        "muted": "#ecdfe3",
        "mutedForeground": "#7a5d68",
        "popover": "#fbf1f3",
        "popoverForeground": "#3a1626",
        "primary": "#c4456f",
        "primaryForeground": "#ffffff",
        "secondary": "#fbe5e9",
        "secondaryForeground": "#562035",
        "accent": "#fdecef",
        "accentForeground": "#3a1626",
        "border": "#e4d5d9",
        "input": "#dbccd0",
        "ring": "#c4456f",
        "midground": "#c4456f",
        "midgroundForeground": "#ffffff",
        "composerRing": "#b23f66",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#fff9fa",
        "sidebarBorder": "#e4d5d9",
        "userBubble": "#fae1e7",
        "userBubbleBorder": "#f4c9d3"
      },
      "terminal": {
        "foreground": "#3a1626",
        "cursor": "#c4456f",
        "red": "#cf3d38",
        "brightRed": "#ba524a",
        "green": "#2c8233",
        "brightGreen": "#457f47",
        "yellow": "#986a00",
        "brightYellow": "#926c26",
        "blue": "#2a73c9",
        "brightBlue": "#4274b4",
        "magenta": "#895bc5",
        "brightMagenta": "#8363b1",
        "cyan": "#007f87",
        "brightCyan": "#187e85",
        "black": "#cbb8be",
        "brightBlack": "#a38992",
        "white": "#7a5d68",
        "brightWhite": "#3a1626"
      },
      "darkTerminal": {
        "foreground": "#3a1626",
        "cursor": "#c4456f",
        "red": "#cf3d38",
        "brightRed": "#ba524a",
        "green": "#2c8233",
        "brightGreen": "#457f47",
        "yellow": "#986a00",
        "brightYellow": "#926c26",
        "blue": "#2a73c9",
        "brightBlue": "#4274b4",
        "magenta": "#895bc5",
        "brightMagenta": "#8363b1",
        "cyan": "#007f87",
        "brightCyan": "#187e85",
        "black": "#cbb8be",
        "brightBlack": "#a38992",
        "white": "#7a5d68",
        "brightWhite": "#3a1626"
      }
    },
    "scene": {
      "engine": "sakura",
      "colors": [
        "#fff6f8",
        "#fbe3ea",
        "#f4b6c8",
        "#e58aa6",
        "#9c3d62"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 0.95,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "noise"
      },
      "glass": {
        "tint": 0.45,
        "focus": 0.25
      }
    },
    "order": 10
  },
  {
    "slug": "aether-helios",
    "label": "Helios",
    "description": "A striped sun over an endless grid, dithered like an old arcade cabinet",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-helios",
      "label": "Helios",
      "description": "A striped sun over an endless grid, dithered like an old arcade cabinet",
      "colors": {
        "background": "#120a24",
        "foreground": "#f6ebe3",
        "card": "#1b132c",
        "cardForeground": "#f6ebe3",
        "muted": "#221b33",
        "mutedForeground": "#9a919a",
        "popover": "#201932",
        "popoverForeground": "#f6ebe3",
        "primary": "#ff7a59",
        "primaryForeground": "#161616",
        "secondary": "#2d1a2e",
        "secondaryForeground": "#fbd4c5",
        "accent": "#23142b",
        "accentForeground": "#f6ebe3",
        "border": "#2d263e",
        "input": "#373047",
        "ring": "#ff7a59",
        "midground": "#ff7a59",
        "midgroundForeground": "#161616",
        "composerRing": "#ff896b",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#0b0619",
        "sidebarBorder": "#2d263e",
        "userBubble": "#38303b",
        "userBubbleBorder": "#5b4f4c"
      },
      "darkColors": {
        "background": "#120a24",
        "foreground": "#f6ebe3",
        "card": "#1b132c",
        "cardForeground": "#f6ebe3",
        "muted": "#221b33",
        "mutedForeground": "#9a919a",
        "popover": "#201932",
        "popoverForeground": "#f6ebe3",
        "primary": "#ff7a59",
        "primaryForeground": "#161616",
        "secondary": "#2d1a2e",
        "secondaryForeground": "#fbd4c5",
        "accent": "#23142b",
        "accentForeground": "#f6ebe3",
        "border": "#2d263e",
        "input": "#373047",
        "ring": "#ff7a59",
        "midground": "#ff7a59",
        "midgroundForeground": "#161616",
        "composerRing": "#ff896b",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#0b0619",
        "sidebarBorder": "#2d263e",
        "userBubble": "#38303b",
        "userBubbleBorder": "#5b4f4c"
      },
      "terminal": {
        "foreground": "#f6ebe3",
        "cursor": "#ff7a59",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#423b50",
        "brightBlack": "#6d6675",
        "white": "#9a919a",
        "brightWhite": "#f6ebe3"
      },
      "darkTerminal": {
        "foreground": "#f6ebe3",
        "cursor": "#ff7a59",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#423b50",
        "brightBlack": "#6d6675",
        "white": "#9a919a",
        "brightWhite": "#f6ebe3"
      },
      "typography": {
        "fontSans": '"Space Grotesk", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
        "fontUrl": "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap"
      }
    },
    "scene": {
      "engine": "horizon",
      "colors": [
        "#120a24",
        "#4a1b5c",
        "#d9426b",
        "#ff9b45",
        "#ffe08a"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 0.9,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 3,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.58,
        "focus": 0.18
      }
    },
    "order": 11
  },
  {
    "slug": "aether-talaria",
    "label": "Talaria",
    "description": "Silver wings at full speed over a sea of cloud, feathers torn loose by the wind",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-talaria",
      "label": "Talaria",
      "description": "Silver wings at full speed over a sea of cloud, feathers torn loose by the wind",
      "colors": {
        "background": "#060a1f",
        "foreground": "#edeeee",
        "card": "#0e1328",
        "cardForeground": "#edeeee",
        "muted": "#151b2f",
        "mutedForeground": "#8f939d",
        "popover": "#13192d",
        "popoverForeground": "#edeeee",
        "primary": "#7fa6ff",
        "primaryForeground": "#161616",
        "secondary": "#131c39",
        "secondaryForeground": "#d4dff3",
        "accent": "#0e1530",
        "accentForeground": "#edeeee",
        "border": "#20263a",
        "input": "#2a3044",
        "ring": "#7fa6ff",
        "midground": "#7fa6ff",
        "midgroundForeground": "#161616",
        "composerRing": "#8caffe",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#030615",
        "sidebarBorder": "#20263a",
        "userBubble": "#1a2445",
        "userBubbleBorder": "#2c3c67"
      },
      "darkColors": {
        "background": "#060a1f",
        "foreground": "#edeeee",
        "card": "#0e1328",
        "cardForeground": "#edeeee",
        "muted": "#151b2f",
        "mutedForeground": "#8f939d",
        "popover": "#13192d",
        "popoverForeground": "#edeeee",
        "primary": "#7fa6ff",
        "primaryForeground": "#161616",
        "secondary": "#131c39",
        "secondaryForeground": "#d4dff3",
        "accent": "#0e1530",
        "accentForeground": "#edeeee",
        "border": "#20263a",
        "input": "#2a3044",
        "ring": "#7fa6ff",
        "midground": "#7fa6ff",
        "midgroundForeground": "#161616",
        "composerRing": "#8caffe",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#030615",
        "sidebarBorder": "#20263a",
        "userBubble": "#1a2445",
        "userBubbleBorder": "#2c3c67"
      },
      "terminal": {
        "foreground": "#edeeee",
        "cursor": "#7fa6ff",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#353b4d",
        "brightBlack": "#616675",
        "white": "#8f939d",
        "brightWhite": "#edeeee"
      },
      "darkTerminal": {
        "foreground": "#edeeee",
        "cursor": "#7fa6ff",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#353b4d",
        "brightBlack": "#616675",
        "white": "#8f939d",
        "brightWhite": "#edeeee"
      }
    },
    "scene": {
      "engine": "wings",
      "colors": [
        "#050816",
        "#101c4a",
        "#3b6cf0",
        "#cdd9ff",
        "#ffcd42"
      ],
      "speed": 1,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.53,
        "focus": 0.18
      }
    },
    "order": 12
  },
  {
    "slug": "aether-styx",
    "label": "Styx",
    "description": "Dark river contours drifting slowly, Hermes guiding the way across",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-styx",
      "label": "Styx",
      "description": "Dark river contours drifting slowly, Hermes guiding the way across",
      "colors": {
        "background": "#03100f",
        "foreground": "#ebf0e9",
        "card": "#0a1917",
        "cardForeground": "#ebf0e9",
        "muted": "#12201f",
        "mutedForeground": "#8d9692",
        "popover": "#101e1d",
        "popoverForeground": "#ebf0e9",
        "primary": "#3fd1bd",
        "primaryForeground": "#161616",
        "secondary": "#082623",
        "secondaryForeground": "#cdeadf",
        "accent": "#061e1c",
        "accentForeground": "#ebf0e9",
        "border": "#1e2b2a",
        "input": "#283533",
        "ring": "#3fd1bd",
        "midground": "#3fd1bd",
        "midgroundForeground": "#161616",
        "composerRing": "#5fd5c2",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#020909",
        "sidebarBorder": "#1e2b2a",
        "userBubble": "#0c302c",
        "userBubbleBorder": "#154d46"
      },
      "darkColors": {
        "background": "#03100f",
        "foreground": "#ebf0e9",
        "card": "#0a1917",
        "cardForeground": "#ebf0e9",
        "muted": "#12201f",
        "mutedForeground": "#8d9692",
        "popover": "#101e1d",
        "popoverForeground": "#ebf0e9",
        "primary": "#3fd1bd",
        "primaryForeground": "#161616",
        "secondary": "#082623",
        "secondaryForeground": "#cdeadf",
        "accent": "#061e1c",
        "accentForeground": "#ebf0e9",
        "border": "#1e2b2a",
        "input": "#283533",
        "ring": "#3fd1bd",
        "midground": "#3fd1bd",
        "midgroundForeground": "#161616",
        "composerRing": "#5fd5c2",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#020909",
        "sidebarBorder": "#1e2b2a",
        "userBubble": "#0c302c",
        "userBubbleBorder": "#154d46"
      },
      "terminal": {
        "foreground": "#ebf0e9",
        "cursor": "#3fd1bd",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#323f3d",
        "brightBlack": "#5f6a67",
        "white": "#8d9692",
        "brightWhite": "#ebf0e9"
      },
      "darkTerminal": {
        "foreground": "#ebf0e9",
        "cursor": "#3fd1bd",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#323f3d",
        "brightBlack": "#5f6a67",
        "white": "#8d9692",
        "brightWhite": "#ebf0e9"
      }
    },
    "scene": {
      "engine": "tides",
      "colors": [
        "#03100f",
        "#0a2b2a",
        "#1e7f78",
        "#7de3d1"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 0.8,
      "density": 0.6,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "none",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.45,
        "focus": 0.18
      }
    },
    "order": 13
  },
  {
    "slug": "aether-phosphor",
    "label": "Phosphor",
    "description": "The classic Hermes amber terminal, raining in text characters",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-phosphor",
      "label": "Phosphor",
      "description": "The classic Hermes amber terminal, raining in text characters",
      "colors": {
        "background": "#0d0a05",
        "foreground": "#f5efe2",
        "card": "#16130c",
        "cardForeground": "#f5efe2",
        "muted": "#1d1a13",
        "mutedForeground": "#989388",
        "popover": "#1b1811",
        "popoverForeground": "#f5efe2",
        "primary": "#ffbf00",
        "primaryForeground": "#161616",
        "secondary": "#281f0b",
        "secondaryForeground": "#f8e5c0",
        "accent": "#1e1709",
        "accentForeground": "#f5efe2",
        "border": "#29251e",
        "input": "#332f28",
        "ring": "#ffbf00",
        "midground": "#ffbf00",
        "midgroundForeground": "#161616",
        "composerRing": "#fec543",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#070603",
        "sidebarBorder": "#29251e",
        "userBubble": "#35280d",
        "userBubbleBorder": "#584312"
      },
      "darkColors": {
        "background": "#0d0a05",
        "foreground": "#f5efe2",
        "card": "#16130c",
        "cardForeground": "#f5efe2",
        "muted": "#1d1a13",
        "mutedForeground": "#989388",
        "popover": "#1b1811",
        "popoverForeground": "#f5efe2",
        "primary": "#ffbf00",
        "primaryForeground": "#161616",
        "secondary": "#281f0b",
        "secondaryForeground": "#f8e5c0",
        "accent": "#1e1709",
        "accentForeground": "#f5efe2",
        "border": "#29251e",
        "input": "#332f28",
        "ring": "#ffbf00",
        "midground": "#ffbf00",
        "midgroundForeground": "#161616",
        "composerRing": "#fec543",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#070603",
        "sidebarBorder": "#29251e",
        "userBubble": "#35280d",
        "userBubbleBorder": "#584312"
      },
      "terminal": {
        "foreground": "#f5efe2",
        "cursor": "#ffbf00",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3e3a32",
        "brightBlack": "#6a655c",
        "white": "#989388",
        "brightWhite": "#f5efe2"
      },
      "darkTerminal": {
        "foreground": "#f5efe2",
        "cursor": "#ffbf00",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3e3a32",
        "brightBlack": "#6a655c",
        "white": "#989388",
        "brightWhite": "#f5efe2"
      },
      "typography": {
        "fontSans": '"JetBrains Mono", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
      }
    },
    "scene": {
      "engine": "rain",
      "colors": [
        "#0d0a05",
        "#3a2606",
        "#c98a00",
        "#ffbf00",
        "#ffe7a3"
      ],
      "speed": 0.8,
      "scale": 1,
      "intensity": 0.95,
      "density": 0.7,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "ascii",
        "pixel": 13,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.18
      }
    },
    "order": 14
  },
  {
    "slug": "aether-caduceus-gold",
    "label": "Caduceus Gold",
    "description": "Sparks rising in the gold-to-bronze of the Hermes banner, pixel dithered",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-caduceus-gold",
      "label": "Caduceus Gold",
      "description": "Sparks rising in the gold-to-bronze of the Hermes banner, pixel dithered",
      "colors": {
        "background": "#0f0d0a",
        "foreground": "#f5f0e4",
        "card": "#181612",
        "cardForeground": "#f5f0e4",
        "muted": "#1f1d19",
        "mutedForeground": "#99958c",
        "popover": "#1d1b17",
        "popoverForeground": "#f5f0e4",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#2a2314",
        "secondaryForeground": "#f7e9c6",
        "accent": "#201b10",
        "accentForeground": "#f5f0e4",
        "border": "#2b2824",
        "input": "#35322e",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#fed25e",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#090706",
        "sidebarBorder": "#2b2824",
        "userBubble": "#2f2114",
        "userBubbleBorder": "#4c321b"
      },
      "darkColors": {
        "background": "#0f0d0a",
        "foreground": "#f5f0e4",
        "card": "#181612",
        "cardForeground": "#f5f0e4",
        "muted": "#1f1d19",
        "mutedForeground": "#99958c",
        "popover": "#1d1b17",
        "popoverForeground": "#f5f0e4",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#2a2314",
        "secondaryForeground": "#f7e9c6",
        "accent": "#201b10",
        "accentForeground": "#f5f0e4",
        "border": "#2b2824",
        "input": "#35322e",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#fed25e",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#090706",
        "sidebarBorder": "#2b2824",
        "userBubble": "#2f2114",
        "userBubbleBorder": "#4c321b"
      },
      "terminal": {
        "foreground": "#f5f0e4",
        "cursor": "#ffcd42",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3f3d37",
        "brightBlack": "#6b6861",
        "white": "#99958c",
        "brightWhite": "#f5f0e4"
      },
      "darkTerminal": {
        "foreground": "#f5f0e4",
        "cursor": "#ffcd42",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3f3d37",
        "brightBlack": "#6b6861",
        "white": "#99958c",
        "brightWhite": "#f5f0e4"
      },
      "typography": {
        "fontSans": '"Courier Prime", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
        "fontUrl": "https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap"
      }
    },
    "scene": {
      "engine": "embers",
      "colors": [
        "#0f0d0a",
        "#3a2408",
        "#cd7f32",
        "#ffbf00",
        "#ffe48a"
      ],
      "speed": 0.8,
      "scale": 1,
      "intensity": 0.9,
      "density": 0.55,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 3,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.53,
        "focus": 0.18
      }
    },
    "order": 15
  },
  {
    "slug": "aether-folio",
    "label": "Folio",
    "description": "Mountains in one-bit ink on paper, like a page from an old field journal",
    "appearance": "light",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-folio",
      "label": "Folio",
      "description": "Mountains in one-bit ink on paper, like a page from an old field journal",
      "colors": {
        "background": "#f2efe6",
        "foreground": "#16161a",
        "card": "#eae8df",
        "cardForeground": "#16161a",
        "muted": "#dbd9d1",
        "mutedForeground": "#5c5b5b",
        "popover": "#edeae1",
        "popoverForeground": "#16161a",
        "primary": "#1b1b1f",
        "primaryForeground": "#ffffff",
        "secondary": "#dad7d0",
        "secondaryForeground": "#17171b",
        "accent": "#e3e1d9",
        "accentForeground": "#16161a",
        "border": "#d1cfc8",
        "input": "#c8c5bf",
        "ring": "#1b1b1f",
        "midground": "#1b1b1f",
        "midgroundForeground": "#ffffff",
        "composerRing": "#1a1a1e",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f7f5ef",
        "sidebarBorder": "#d1cfc8",
        "userBubble": "#d5d2cb",
        "userBubbleBorder": "#b4b2ad"
      },
      "darkColors": {
        "background": "#f2efe6",
        "foreground": "#16161a",
        "card": "#eae8df",
        "cardForeground": "#16161a",
        "muted": "#dbd9d1",
        "mutedForeground": "#5c5b5b",
        "popover": "#edeae1",
        "popoverForeground": "#16161a",
        "primary": "#1b1b1f",
        "primaryForeground": "#ffffff",
        "secondary": "#dad7d0",
        "secondaryForeground": "#17171b",
        "accent": "#e3e1d9",
        "accentForeground": "#16161a",
        "border": "#d1cfc8",
        "input": "#c8c5bf",
        "ring": "#1b1b1f",
        "midground": "#1b1b1f",
        "midgroundForeground": "#ffffff",
        "composerRing": "#1a1a1e",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f7f5ef",
        "sidebarBorder": "#d1cfc8",
        "userBubble": "#d5d2cb",
        "userBubbleBorder": "#b4b2ad"
      },
      "terminal": {
        "foreground": "#16161a",
        "cursor": "#1b1b1f",
        "red": "#c83733",
        "brightRed": "#b44c44",
        "green": "#267d2e",
        "brightGreen": "#3f7941",
        "yellow": "#906500",
        "brightYellow": "#8d661f",
        "blue": "#246dc3",
        "brightBlue": "#3c6ead",
        "magenta": "#8356bf",
        "brightMagenta": "#7d5eaa",
        "cyan": "#007981",
        "brightCyan": "#0b797f",
        "black": "#b4b2ad",
        "brightBlack": "#868482",
        "white": "#5c5b5b",
        "brightWhite": "#16161a"
      },
      "darkTerminal": {
        "foreground": "#16161a",
        "cursor": "#1b1b1f",
        "red": "#c83733",
        "brightRed": "#b44c44",
        "green": "#267d2e",
        "brightGreen": "#3f7941",
        "yellow": "#906500",
        "brightYellow": "#8d661f",
        "blue": "#246dc3",
        "brightBlue": "#3c6ead",
        "magenta": "#8356bf",
        "brightMagenta": "#7d5eaa",
        "cyan": "#007981",
        "brightCyan": "#0b797f",
        "black": "#b4b2ad",
        "brightBlack": "#868482",
        "white": "#5c5b5b",
        "brightWhite": "#16161a"
      },
      "typography": {
        "fontSans": '"Courier Prime", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
        "fontUrl": "https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap"
      }
    },
    "scene": {
      "engine": "summit",
      "colors": [
        "#f2efe6",
        "#1b1b1f"
      ],
      "speed": 0.5,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": true,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 2,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.25
      }
    },
    "order": 16
  },
  {
    "slug": "aether-pocket",
    "label": "Pocket",
    "description": "Moonlit sea in four shades of handheld green, chunky and nostalgic",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-pocket",
      "label": "Pocket",
      "description": "Moonlit sea in four shades of handheld green, chunky and nostalgic",
      "colors": {
        "background": "#0f380f",
        "foreground": "#eeefe2",
        "card": "#1b4019",
        "cardForeground": "#eeefe2",
        "muted": "#234721",
        "mutedForeground": "#9eaf95",
        "popover": "#21451f",
        "popoverForeground": "#eeefe2",
        "primary": "#9bbc0f",
        "primaryForeground": "#161616",
        "secondary": "#234912",
        "secondaryForeground": "#dbe4be",
        "accent": "#1c4311",
        "accentForeground": "#eeefe2",
        "border": "#30512c",
        "input": "#3a5936",
        "ring": "#9bbc0f",
        "midground": "#9bbc0f",
        "midgroundForeground": "#161616",
        "composerRing": "#a4c340",
        "destructive": "#ff6358",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#092909",
        "sidebarBorder": "#30512c",
        "userBubble": "#2b5013",
        "userBubbleBorder": "#406515"
      },
      "darkColors": {
        "background": "#0f380f",
        "foreground": "#eeefe2",
        "card": "#1b4019",
        "cardForeground": "#eeefe2",
        "muted": "#234721",
        "mutedForeground": "#9eaf95",
        "popover": "#21451f",
        "popoverForeground": "#eeefe2",
        "primary": "#9bbc0f",
        "primaryForeground": "#161616",
        "secondary": "#234912",
        "secondaryForeground": "#dbe4be",
        "accent": "#1c4311",
        "accentForeground": "#eeefe2",
        "border": "#30512c",
        "input": "#3a5936",
        "ring": "#9bbc0f",
        "midground": "#9bbc0f",
        "midgroundForeground": "#161616",
        "composerRing": "#a4c340",
        "destructive": "#ff6358",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#092909",
        "sidebarBorder": "#30512c",
        "userBubble": "#2b5013",
        "userBubbleBorder": "#406515"
      },
      "terminal": {
        "foreground": "#eeefe2",
        "cursor": "#9bbc0f",
        "red": "#fb675d",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#446240",
        "brightBlack": "#6f8668",
        "white": "#9eaf95",
        "brightWhite": "#eeefe2"
      },
      "darkTerminal": {
        "foreground": "#eeefe2",
        "cursor": "#9bbc0f",
        "red": "#fb675d",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#446240",
        "brightBlack": "#6f8668",
        "white": "#9eaf95",
        "brightWhite": "#eeefe2"
      },
      "typography": {
        "fontSans": '"JetBrains Mono", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
      }
    },
    "scene": {
      "engine": "moonsea",
      "colors": [
        "#0f380f",
        "#306230",
        "#8bac0f",
        "#9bbc0f"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 4,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.55,
        "focus": 0.18
      }
    },
    "order": 17
  },
  {
    "slug": "aether-solstice",
    "label": "Solstice",
    "description": "The longest night on Olympus in Hermes navy: snow on the temple, the sun's first gold coming back",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-solstice",
      "label": "Solstice",
      "description": "The longest night on Olympus in Hermes navy: snow on the temple, the sun's first gold coming back",
      "colors": {
        "background": "#0b0b24",
        "foreground": "#f2f2f2",
        "card": "#13142d",
        "cardForeground": "#f2f2f2",
        "muted": "#1b1c34",
        "mutedForeground": "#9496a2",
        "popover": "#191a33",
        "popoverForeground": "#f2f2f2",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#252430",
        "secondaryForeground": "#f5ebd2",
        "accent": "#1b1b2c",
        "accentForeground": "#f2f2f2",
        "border": "#262840",
        "input": "#303249",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#fed261",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#060619",
        "sidebarBorder": "#262840",
        "userBubble": "#322e34",
        "userBubbleBorder": "#564b3e"
      },
      "darkColors": {
        "background": "#0b0b24",
        "foreground": "#f2f2f2",
        "card": "#13142d",
        "cardForeground": "#f2f2f2",
        "muted": "#1b1c34",
        "mutedForeground": "#9496a2",
        "popover": "#191a33",
        "popoverForeground": "#f2f2f2",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#252430",
        "secondaryForeground": "#f5ebd2",
        "accent": "#1b1b2c",
        "accentForeground": "#f2f2f2",
        "border": "#262840",
        "input": "#303249",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#fed261",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#060619",
        "sidebarBorder": "#262840",
        "userBubble": "#322e34",
        "userBubbleBorder": "#564b3e"
      },
      "terminal": {
        "foreground": "#f2f2f2",
        "cursor": "#ffcd42",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3a3d53",
        "brightBlack": "#66697b",
        "white": "#9496a2",
        "brightWhite": "#f2f2f2"
      },
      "darkTerminal": {
        "foreground": "#f2f2f2",
        "cursor": "#ffcd42",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3a3d53",
        "brightBlack": "#66697b",
        "white": "#9496a2",
        "brightWhite": "#f2f2f2"
      }
    },
    "scene": {
      "engine": "temple",
      "colors": [
        "#07071a",
        "#12144a",
        "#3a3fa8",
        "#dfe2ff",
        "#ffcd42"
      ],
      "speed": 0.5,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.2
      },
      "weather": {
        "default": "snow",
        "allow": [
          "clear",
          "snow"
        ],
        "density": 0.1
      },
      "living": {
        "send": "gust",
        "thinking": "auto",
        "tool": "auto",
        "done": "auto"
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": true,
        "garland": false,
        "snow_color": "#eef0ff"
      },
      "schedule_hint": "night"
    },
    "order": 18,
    "collection": "winter"
  },
  {
    "slug": "aether-hestia",
    "label": "Hestia",
    "description": "The hearth goddess's fire in a stone hearth, warm light on the brick, frost on the panes",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-hestia",
      "label": "Hestia",
      "description": "The hearth goddess's fire in a stone hearth, warm light on the brick, frost on the panes",
      "colors": {
        "background": "#140907",
        "foreground": "#f4ede3",
        "card": "#1d120f",
        "cardForeground": "#f4ede3",
        "muted": "#251916",
        "mutedForeground": "#9b918a",
        "popover": "#231714",
        "popoverForeground": "#f4ede3",
        "primary": "#f2a04a",
        "primaryForeground": "#161616",
        "secondary": "#2d1a10",
        "secondaryForeground": "#f5ddc4",
        "accent": "#24140d",
        "accentForeground": "#f4ede3",
        "border": "#302421",
        "input": "#3a2e2a",
        "ring": "#f2a04a",
        "midground": "#f2a04a",
        "midgroundForeground": "#161616",
        "composerRing": "#f3aa60",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#0d0504",
        "sidebarBorder": "#302421",
        "userBubble": "#392214",
        "userBubbleBorder": "#5a391e"
      },
      "darkColors": {
        "background": "#140907",
        "foreground": "#f4ede3",
        "card": "#1d120f",
        "cardForeground": "#f4ede3",
        "muted": "#251916",
        "mutedForeground": "#9b918a",
        "popover": "#231714",
        "popoverForeground": "#f4ede3",
        "primary": "#f2a04a",
        "primaryForeground": "#161616",
        "secondary": "#2d1a10",
        "secondaryForeground": "#f5ddc4",
        "accent": "#24140d",
        "accentForeground": "#f4ede3",
        "border": "#302421",
        "input": "#3a2e2a",
        "ring": "#f2a04a",
        "midground": "#f2a04a",
        "midgroundForeground": "#161616",
        "composerRing": "#f3aa60",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#0d0504",
        "sidebarBorder": "#302421",
        "userBubble": "#392214",
        "userBubbleBorder": "#5a391e"
      },
      "terminal": {
        "foreground": "#f4ede3",
        "cursor": "#f2a04a",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#443834",
        "brightBlack": "#6f645e",
        "white": "#9b918a",
        "brightWhite": "#f4ede3"
      },
      "darkTerminal": {
        "foreground": "#f4ede3",
        "cursor": "#f2a04a",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#443834",
        "brightBlack": "#6f645e",
        "white": "#9b918a",
        "brightWhite": "#f4ede3"
      }
    },
    "scene": {
      "engine": "hearth",
      "colors": [
        "#0d0605",
        "#3a160b",
        "#8a3414",
        "#e07a2a",
        "#ffd79a"
      ],
      "speed": 0.8,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 3,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.55,
        "focus": 0.2
      },
      "weather": {
        "default": "clear",
        "allow": [
          "clear"
        ]
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": false,
        "garland": false,
        "snow_color": "#fff4ea"
      },
      "schedule_hint": "evening"
    },
    "order": 19,
    "collection": "winter"
  },
  {
    "slug": "aether-boreas",
    "label": "Boreas",
    "description": "The north wind over the ranges: a blizzard in ink and pale blue on paper",
    "appearance": "light",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-boreas",
      "label": "Boreas",
      "description": "The north wind over the ranges: a blizzard in ink and pale blue on paper",
      "colors": {
        "background": "#eef1f8",
        "foreground": "#0e1533",
        "card": "#e6eaf2",
        "cardForeground": "#0e1533",
        "muted": "#d7dbe5",
        "mutedForeground": "#545c75",
        "popover": "#e9ecf4",
        "popoverForeground": "#0e1533",
        "primary": "#2b49c8",
        "primaryForeground": "#ffffff",
        "secondary": "#d8e1f5",
        "secondaryForeground": "#142051",
        "accent": "#e1e7f6",
        "accentForeground": "#0e1533",
        "border": "#cdd1dc",
        "input": "#c2c7d4",
        "ring": "#2b49c8",
        "midground": "#2b49c8",
        "midgroundForeground": "#ffffff",
        "composerRing": "#2742b4",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f4f6fa",
        "sidebarBorder": "#cdd1dc",
        "userBubble": "#d4def4",
        "userBubbleBorder": "#b7c7ef"
      },
      "darkColors": {
        "background": "#eef1f8",
        "foreground": "#0e1533",
        "card": "#e6eaf2",
        "cardForeground": "#0e1533",
        "muted": "#d7dbe5",
        "mutedForeground": "#545c75",
        "popover": "#e9ecf4",
        "popoverForeground": "#0e1533",
        "primary": "#2b49c8",
        "primaryForeground": "#ffffff",
        "secondary": "#d8e1f5",
        "secondaryForeground": "#142051",
        "accent": "#e1e7f6",
        "accentForeground": "#0e1533",
        "border": "#cdd1dc",
        "input": "#c2c7d4",
        "ring": "#2b49c8",
        "midground": "#2b49c8",
        "midgroundForeground": "#ffffff",
        "composerRing": "#2742b4",
        "destructive": "#cf222e",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f4f6fa",
        "sidebarBorder": "#cdd1dc",
        "userBubble": "#d4def4",
        "userBubbleBorder": "#b7c7ef"
      },
      "terminal": {
        "foreground": "#0e1533",
        "cursor": "#2b49c8",
        "red": "#ca3834",
        "brightRed": "#b54d45",
        "green": "#287e2f",
        "brightGreen": "#407a42",
        "yellow": "#926600",
        "brightYellow": "#8e6720",
        "blue": "#256ec5",
        "brightBlue": "#3d70ae",
        "magenta": "#8557c0",
        "brightMagenta": "#7e5fac",
        "cyan": "#007a82",
        "brightCyan": "#107a81",
        "black": "#afb4c3",
        "brightBlack": "#7f869b",
        "white": "#545c75",
        "brightWhite": "#0e1533"
      },
      "darkTerminal": {
        "foreground": "#0e1533",
        "cursor": "#2b49c8",
        "red": "#ca3834",
        "brightRed": "#b54d45",
        "green": "#287e2f",
        "brightGreen": "#407a42",
        "yellow": "#926600",
        "brightYellow": "#8e6720",
        "blue": "#256ec5",
        "brightBlue": "#3d70ae",
        "magenta": "#8557c0",
        "brightMagenta": "#7e5fac",
        "cyan": "#007a82",
        "brightCyan": "#107a81",
        "black": "#afb4c3",
        "brightBlack": "#7f869b",
        "white": "#545c75",
        "brightWhite": "#0e1533"
      }
    },
    "scene": {
      "engine": "drift",
      "colors": [
        "#f4f6fb",
        "#d5dcec",
        "#8e9cc0",
        "#3a4570",
        "#0e1533"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.25
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": false,
        "garland": false,
        "snow_color": "#ffffff"
      },
      "schedule_hint": "morning"
    },
    "order": 20,
    "collection": "winter"
  },
  {
    "slug": "aether-hyperborea",
    "label": "Hyperborea",
    "description": "The land beyond the north wind: an aurora in three curtains over a snowfield and a ridge of pines",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-hyperborea",
      "label": "Hyperborea",
      "description": "The land beyond the north wind: an aurora in three curtains over a snowfield and a ridge of pines",
      "colors": {
        "background": "#04101c",
        "foreground": "#edf2e9",
        "card": "#0c1925",
        "cardForeground": "#edf2e9",
        "muted": "#13202c",
        "mutedForeground": "#8f9899",
        "popover": "#121f2a",
        "popoverForeground": "#edf2e9",
        "primary": "#5ef0b4",
        "primaryForeground": "#161616",
        "secondary": "#0c2a2f",
        "secondaryForeground": "#d4f2dd",
        "accent": "#092028",
        "accentForeground": "#edf2e9",
        "border": "#1f2c37",
        "input": "#293640",
        "ring": "#5ef0b4",
        "midground": "#5ef0b4",
        "midgroundForeground": "#161616",
        "composerRing": "#77f1ba",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#020913",
        "sidebarBorder": "#1f2c37",
        "userBubble": "#113638",
        "userBubbleBorder": "#1f574f"
      },
      "darkColors": {
        "background": "#04101c",
        "foreground": "#edf2e9",
        "card": "#0c1925",
        "cardForeground": "#edf2e9",
        "muted": "#13202c",
        "mutedForeground": "#8f9899",
        "popover": "#121f2a",
        "popoverForeground": "#edf2e9",
        "primary": "#5ef0b4",
        "primaryForeground": "#161616",
        "secondary": "#0c2a2f",
        "secondaryForeground": "#d4f2dd",
        "accent": "#092028",
        "accentForeground": "#edf2e9",
        "border": "#1f2c37",
        "input": "#293640",
        "ring": "#5ef0b4",
        "midground": "#5ef0b4",
        "midgroundForeground": "#161616",
        "composerRing": "#77f1ba",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#020913",
        "sidebarBorder": "#1f2c37",
        "userBubble": "#113638",
        "userBubbleBorder": "#1f574f"
      },
      "terminal": {
        "foreground": "#edf2e9",
        "cursor": "#5ef0b4",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#344049",
        "brightBlack": "#616c71",
        "white": "#8f9899",
        "brightWhite": "#edf2e9"
      },
      "darkTerminal": {
        "foreground": "#edf2e9",
        "cursor": "#5ef0b4",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#344049",
        "brightBlack": "#616c71",
        "white": "#8f9899",
        "brightWhite": "#edf2e9"
      }
    },
    "scene": {
      "engine": "pines",
      "colors": [
        "#030a14",
        "#0a2a3a",
        "#1f7a6e",
        "#7ef0c4",
        "#f0fff8"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 1,
      "density": 0.6,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.61,
        "focus": 0.2
      },
      "weather": {
        "default": "snow",
        "allow": [
          "clear",
          "snow"
        ],
        "density": 0.08
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": true,
        "garland": false,
        "snow_color": "#f0fff8"
      },
      "schedule_hint": "night"
    },
    "order": 21,
    "collection": "winter"
  },
  {
    "slug": "aether-saturnalia",
    "label": "Saturnalia",
    "description": "Christmas Eve: a lit tree with a star and presents, snowy rooftops, and a sleigh across the moon when you send",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-saturnalia",
      "label": "Saturnalia",
      "description": "Christmas Eve: a lit tree with a star and presents, snowy rooftops, and a sleigh across the moon when you send",
      "colors": {
        "background": "#08160f",
        "foreground": "#f3eee3",
        "card": "#111f17",
        "cardForeground": "#f3eee3",
        "muted": "#19261e",
        "mutedForeground": "#95988e",
        "popover": "#17241c",
        "popoverForeground": "#f3eee3",
        "primary": "#e3b24a",
        "primaryForeground": "#161616",
        "secondary": "#232918",
        "secondaryForeground": "#f0e1c4",
        "accent": "#192215",
        "accentForeground": "#f3eee3",
        "border": "#253129",
        "input": "#2f3b32",
        "ring": "#e3b24a",
        "midground": "#e3b24a",
        "midgroundForeground": "#161616",
        "composerRing": "#e5b961",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#040e09",
        "sidebarBorder": "#253129",
        "userBubble": "#2e311c",
        "userBubbleBorder": "#4f4926"
      },
      "darkColors": {
        "background": "#08160f",
        "foreground": "#f3eee3",
        "card": "#111f17",
        "cardForeground": "#f3eee3",
        "muted": "#19261e",
        "mutedForeground": "#95988e",
        "popover": "#17241c",
        "popoverForeground": "#f3eee3",
        "primary": "#e3b24a",
        "primaryForeground": "#161616",
        "secondary": "#232918",
        "secondaryForeground": "#f0e1c4",
        "accent": "#192215",
        "accentForeground": "#f3eee3",
        "border": "#253129",
        "input": "#2f3b32",
        "ring": "#e3b24a",
        "midground": "#e3b24a",
        "midgroundForeground": "#161616",
        "composerRing": "#e5b961",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#040e09",
        "sidebarBorder": "#253129",
        "userBubble": "#2e311c",
        "userBubbleBorder": "#4f4926"
      },
      "terminal": {
        "foreground": "#f3eee3",
        "cursor": "#e3b24a",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3a443c",
        "brightBlack": "#676e64",
        "white": "#95988e",
        "brightWhite": "#f3eee3"
      },
      "darkTerminal": {
        "foreground": "#f3eee3",
        "cursor": "#e3b24a",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#3a443c",
        "brightBlack": "#676e64",
        "white": "#95988e",
        "brightWhite": "#f3eee3"
      }
    },
    "scene": {
      "engine": "yule",
      "colors": [
        "#07130e",
        "#174a2c",
        "#c4252f",
        "#eab54a",
        "#fff4dc"
      ],
      "speed": 0.7,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.61,
        "focus": 0.2
      },
      "weather": {
        "default": "snow",
        "allow": [
          "clear",
          "snow"
        ],
        "density": 0.05
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": false,
        "garland": true,
        "snow_color": "#fffaf0"
      },
      "schedule_hint": "evening"
    },
    "order": 22,
    "collection": "winter"
  },
  {
    "slug": "aether-kairos",
    "label": "Kairos",
    "description": "Midnight over the temple city, fireworks for the right moment, for New Year's Eve",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-kairos",
      "label": "Kairos",
      "description": "Midnight over the temple city, fireworks for the right moment, for New Year's Eve",
      "colors": {
        "background": "#05052a",
        "foreground": "#f2f2f2",
        "card": "#0b0f33",
        "cardForeground": "#f2f2f2",
        "muted": "#12183b",
        "mutedForeground": "#9094a6",
        "popover": "#101639",
        "popoverForeground": "#f2f2f2",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#1d2036",
        "secondaryForeground": "#f5ebd2",
        "accent": "#131732",
        "accentForeground": "#f2f2f2",
        "border": "#1e2446",
        "input": "#282f4f",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#fed261",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#03031e",
        "sidebarBorder": "#1e2446",
        "userBubble": "#2a2b3b",
        "userBubbleBorder": "#4f4945"
      },
      "darkColors": {
        "background": "#05052a",
        "foreground": "#f2f2f2",
        "card": "#0b0f33",
        "cardForeground": "#f2f2f2",
        "muted": "#12183b",
        "mutedForeground": "#9094a6",
        "popover": "#101639",
        "popoverForeground": "#f2f2f2",
        "primary": "#ffcd42",
        "primaryForeground": "#161616",
        "secondary": "#1d2036",
        "secondaryForeground": "#f5ebd2",
        "accent": "#131732",
        "accentForeground": "#f2f2f2",
        "border": "#1e2446",
        "input": "#282f4f",
        "ring": "#ffcd42",
        "midground": "#ffcd42",
        "midgroundForeground": "#161616",
        "composerRing": "#fed261",
        "destructive": "#f85149",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#03031e",
        "sidebarBorder": "#1e2446",
        "userBubble": "#2a2b3b",
        "userBubbleBorder": "#4f4945"
      },
      "terminal": {
        "foreground": "#f2f2f2",
        "cursor": "#ffcd42",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#323959",
        "brightBlack": "#606780",
        "white": "#9094a6",
        "brightWhite": "#f2f2f2"
      },
      "darkTerminal": {
        "foreground": "#f2f2f2",
        "cursor": "#ffcd42",
        "red": "#e5534b",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#323959",
        "brightBlack": "#606780",
        "white": "#9094a6",
        "brightWhite": "#f2f2f2"
      }
    },
    "scene": {
      "engine": "fireworks",
      "colors": [
        "#02021a",
        "#0a0a5a",
        "#0000f2",
        "#ffcd42",
        "#ffffff"
      ],
      "speed": 0.8,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.6,
        "focus": 0.2
      },
      "weather": {
        "default": "clear",
        "allow": [
          "clear",
          "snow"
        ]
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": false,
        "garland": false,
        "snow_color": "#ffffff"
      },
      "schedule_hint": "night"
    },
    "order": 23,
    "collection": "winter"
  },
  {
    "slug": "aether-pocket-winter",
    "label": "Pocket Winter",
    "description": "Snow in four shades of handheld green, pines and a low moon",
    "appearance": "dark",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-pocket-winter",
      "label": "Pocket Winter",
      "description": "Snow in four shades of handheld green, pines and a low moon",
      "colors": {
        "background": "#0f380f",
        "foreground": "#eeefe2",
        "card": "#1b4019",
        "cardForeground": "#eeefe2",
        "muted": "#234721",
        "mutedForeground": "#9eaf95",
        "popover": "#21451f",
        "popoverForeground": "#eeefe2",
        "primary": "#9bbc0f",
        "primaryForeground": "#161616",
        "secondary": "#234912",
        "secondaryForeground": "#dbe4be",
        "accent": "#1c4311",
        "accentForeground": "#eeefe2",
        "border": "#30512c",
        "input": "#3a5936",
        "ring": "#9bbc0f",
        "midground": "#9bbc0f",
        "midgroundForeground": "#161616",
        "composerRing": "#a4c340",
        "destructive": "#ff6358",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#092909",
        "sidebarBorder": "#30512c",
        "userBubble": "#2b5013",
        "userBubbleBorder": "#406515"
      },
      "darkColors": {
        "background": "#0f380f",
        "foreground": "#eeefe2",
        "card": "#1b4019",
        "cardForeground": "#eeefe2",
        "muted": "#234721",
        "mutedForeground": "#9eaf95",
        "popover": "#21451f",
        "popoverForeground": "#eeefe2",
        "primary": "#9bbc0f",
        "primaryForeground": "#161616",
        "secondary": "#234912",
        "secondaryForeground": "#dbe4be",
        "accent": "#1c4311",
        "accentForeground": "#eeefe2",
        "border": "#30512c",
        "input": "#3a5936",
        "ring": "#9bbc0f",
        "midground": "#9bbc0f",
        "midgroundForeground": "#161616",
        "composerRing": "#a4c340",
        "destructive": "#ff6358",
        "destructiveForeground": "#161616",
        "sidebarBackground": "#092909",
        "sidebarBorder": "#30512c",
        "userBubble": "#2b5013",
        "userBubbleBorder": "#406515"
      },
      "terminal": {
        "foreground": "#eeefe2",
        "cursor": "#9bbc0f",
        "red": "#fb675d",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#446240",
        "brightBlack": "#6f8668",
        "white": "#9eaf95",
        "brightWhite": "#eeefe2"
      },
      "darkTerminal": {
        "foreground": "#eeefe2",
        "cursor": "#9bbc0f",
        "red": "#fb675d",
        "brightRed": "#f18378",
        "green": "#57ab5a",
        "brightGreen": "#83c084",
        "yellow": "#c69026",
        "brightYellow": "#d5ac68",
        "blue": "#539bf5",
        "brightBlue": "#80b5f9",
        "magenta": "#b083f0",
        "brightMagenta": "#c3a3f6",
        "cyan": "#39c5cf",
        "brightCyan": "#7ad4db",
        "black": "#446240",
        "brightBlack": "#6f8668",
        "white": "#9eaf95",
        "brightWhite": "#eeefe2"
      },
      "typography": {
        "fontSans": '"JetBrains Mono", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
      }
    },
    "scene": {
      "engine": "pines",
      "colors": [
        "#0f380f",
        "#306230",
        "#8bac0f",
        "#9bbc0f"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.1,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "pixel",
        "pixel": 5,
        "levels": 0,
        "pattern": "bayer4"
      },
      "glass": {
        "tint": 0.55,
        "focus": 0.18
      },
      "weather": {
        "default": "snow",
        "allow": [
          "clear",
          "snow"
        ],
        "density": 0.1
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": false,
        "garland": false,
        "snow_color": "#f2f8e4"
      }
    },
    "order": 24,
    "collection": "winter"
  },
  {
    "slug": "aether-evergreen-folio",
    "label": "Evergreen Folio",
    "description": "A pine grove in soft green ink on warm paper, a cabin at its edge, like a winter field journal",
    "appearance": "light",
    "source": "preset",
    "created_at": 0,
    "updated_at": 0,
    "theme": {
      "name": "aether-evergreen-folio",
      "label": "Evergreen Folio",
      "description": "A pine grove in soft green ink on warm paper, a cabin at its edge, like a winter field journal",
      "colors": {
        "background": "#efe9dc",
        "foreground": "#23302a",
        "card": "#e8e3d6",
        "cardForeground": "#23302a",
        "muted": "#dbd7ca",
        "mutedForeground": "#5a5f58",
        "popover": "#eae5d8",
        "popoverForeground": "#23302a",
        "primary": "#4f6b58",
        "primaryForeground": "#ffffff",
        "secondary": "#dedcce",
        "secondaryForeground": "#2c3c34",
        "accent": "#e5e1d4",
        "accentForeground": "#23302a",
        "border": "#d2cec2",
        "input": "#c9c6bb",
        "ring": "#4f6b58",
        "midground": "#4f6b58",
        "midgroundForeground": "#ffffff",
        "composerRing": "#496452",
        "destructive": "#cd202d",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f5f1e8",
        "sidebarBorder": "#d2cec2",
        "userBubble": "#dbd9cb",
        "userBubbleBorder": "#c3c7b8"
      },
      "darkColors": {
        "background": "#efe9dc",
        "foreground": "#23302a",
        "card": "#e8e3d6",
        "cardForeground": "#23302a",
        "muted": "#dbd7ca",
        "mutedForeground": "#5a5f58",
        "popover": "#eae5d8",
        "popoverForeground": "#23302a",
        "primary": "#4f6b58",
        "primaryForeground": "#ffffff",
        "secondary": "#dedcce",
        "secondaryForeground": "#2c3c34",
        "accent": "#e5e1d4",
        "accentForeground": "#23302a",
        "border": "#d2cec2",
        "input": "#c9c6bb",
        "ring": "#4f6b58",
        "midground": "#4f6b58",
        "midgroundForeground": "#ffffff",
        "composerRing": "#496452",
        "destructive": "#cd202d",
        "destructiveForeground": "#ffffff",
        "sidebarBackground": "#f5f1e8",
        "sidebarBorder": "#d2cec2",
        "userBubble": "#dbd9cb",
        "userBubbleBorder": "#c3c7b8"
      },
      "terminal": {
        "foreground": "#23302a",
        "cursor": "#4f6b58",
        "red": "#c4322f",
        "brightRed": "#b04841",
        "green": "#21792a",
        "brightGreen": "#3c763f",
        "yellow": "#8c6100",
        "brightYellow": "#886319",
        "blue": "#1f69bf",
        "brightBlue": "#396baa",
        "magenta": "#8052bb",
        "brightMagenta": "#7a5aa7",
        "cyan": "#00757d",
        "brightCyan": "#02757c",
        "black": "#b7b7ab",
        "brightBlack": "#84877e",
        "white": "#5a5f58",
        "brightWhite": "#23302a"
      },
      "darkTerminal": {
        "foreground": "#23302a",
        "cursor": "#4f6b58",
        "red": "#c4322f",
        "brightRed": "#b04841",
        "green": "#21792a",
        "brightGreen": "#3c763f",
        "yellow": "#8c6100",
        "brightYellow": "#886319",
        "blue": "#1f69bf",
        "brightBlue": "#396baa",
        "magenta": "#8052bb",
        "brightMagenta": "#7a5aa7",
        "cyan": "#00757d",
        "brightCyan": "#02757c",
        "black": "#b7b7ab",
        "brightBlack": "#84877e",
        "white": "#5a5f58",
        "brightWhite": "#23302a"
      }
    },
    "scene": {
      "engine": "cabin",
      "colors": [
        "#efe9dc",
        "#d6cfbd",
        "#9ba08b",
        "#5d6e5f",
        "#2f3a33"
      ],
      "speed": 0.6,
      "scale": 1,
      "intensity": 1,
      "density": 0.5,
      "direction": 0,
      "seed": 7,
      "invert": false,
      "svg": null,
      "finish": {
        "style": "dither",
        "pixel": 2,
        "levels": 0,
        "pattern": "bayer8"
      },
      "glass": {
        "tint": 0.55,
        "focus": 0.25
      },
      "weather": {
        "default": "snow",
        "allow": [
          "clear",
          "snow"
        ],
        "density": 0.08
      },
      "touches": {
        "chatbox_snow": true,
        "frost": true,
        "icicles": false,
        "garland": false,
        "snow_color": "#fffdf8"
      },
      "schedule_hint": "morning"
    },
    "order": 25,
    "collection": "winter"
  }
];
var FINISHES = [
  {
    "style": "none",
    "description": "smooth colour",
    "pixel": 2
  },
  {
    "style": "dither",
    "description": "ordered (Bayer) dithering to the scene colours, crisp pixels",
    "pixel": 3
  },
  {
    "style": "halftone",
    "description": "printed dots sized by brightness",
    "pixel": 7
  },
  {
    "style": "ascii",
    "description": "the scene drawn in text characters",
    "pixel": 12
  },
  {
    "style": "grain",
    "description": "smooth colour with film grain",
    "pixel": 2
  },
  {
    "style": "braille",
    "description": "the scene drawn in braille dots, dithered",
    "pixel": 12
  },
  {
    "style": "scanlines",
    "description": "smooth colour with scanlines",
    "pixel": 3
  },
  {
    "style": "crt",
    "description": "an old monitor: scanlines, phosphor mask, colour fringing, curved glass",
    "pixel": 3
  },
  {
    "style": "glitch",
    "description": "clean, with brief signal-loss bursts every few seconds",
    "pixel": 2
  },
  {
    "style": "pixel",
    "description": "chunky mosaic pixels without dithering",
    "pixel": 6
  }
];

// desktop-src/state.js
var SETTINGS_KEY = "settings.v1";
var SEEN_KEY = "seen.v1";
var SAVED_KEY = "saved.v1";
var PREVIOUS_KEY = "previous.v1";
var SEEN_PENDING_KEY = "pending-seen.v1";
var UNDO_KEY = "undo.v1";
var RECOLOURS_KEY = "recolours.v1";
var DEFAULT_SETTINGS = {
  motion: "full",
  // full | calm | still
  followReducedMotion: true,
  pauseUnfocused: false,
  pointer: false,
  // false keeps meaning Off (older saves)
  pointerMode: "auto",
  // auto | lens | ripples | well | repel | wind | off: how the scene reacts to the pointer
  strength: "balanced",
  // calm | balanced | vivid: how much the glass veil covers the scene
  sidebarGlass: true,
  // frosted glass behind the side panels
  quality: "balanced",
  // battery | balanced | high
  toast: true,
  living: "reactive",
  touches: true,
  seasonal: true,
  schedule: null
};
var presetMap = Object.fromEntries(PRESETS.map((r) => [r.slug, r]));
var $saved = sdk.atom({});
var $settings = sdk.atom({ ...DEFAULT_SETTINGS });
var $themeName = sdk.atom("");
var $paintedName = sdk.atom("");
var $agentHalf = sdk.atom(null);
var $editing = sdk.atom("");
var $themeList = sdk.atom([]);
var $community = sdk.atom({ themes: {}, plugins: {} });
var $recolours = sdk.atom({});
var $recolouring = sdk.atom(null);
function openEditor(slug) {
  $editing.set(typeof slug === "string" ? slug : "");
}
function closeEditor() {
  $editing.set("");
}
var $catalog = sdk.computed($saved, (saved) => ({ ...presetMap, ...saved }));
var $active = sdk.computed([$catalog, $paintedName], (catalog, name) => catalog[slugIn(catalog, name)] || null);
var storage = null;
var LIVING = ["off", "ambient", "reactive"];
var $seenColours = sdk.atom({});
function readSettings(saved) {
  const merged = { ...DEFAULT_SETTINGS, ...saved && typeof saved === "object" ? saved : {} };
  if (merged.livingSet !== true || !LIVING.includes(merged.living)) merged.living = DEFAULT_SETTINGS.living;
  if (merged.pointerSet !== true) merged.pointer = false;
  return merged;
}
function bindStorage(ctxStorage) {
  storage = ctxStorage;
  $settings.set(readSettings(storage.get(SETTINGS_KEY, null)));
  const saved = storage.get(SAVED_KEY, {});
  $saved.set(saved && typeof saved === "object" ? sanitizeSaved(saved) : {});
  const recolours = storage.get(RECOLOURS_KEY, {});
  $recolours.set(recolours && typeof recolours === "object" ? sanitizeRecolours(recolours) : {});
  const seen = storage.get(SEEN_KEY, {});
  $seenColours.set(seen && typeof seen === "object" ? seen : {});
}
function rememberColours(name, colors) {
  if (!name || !colors || typeof colors.background !== "string") return;
  const next = { background: colors.background, foreground: colors.foreground, primary: colors.primary };
  const had = $seenColours.get()[name];
  if (had && had.background === next.background && had.foreground === next.foreground && had.primary === next.primary) return;
  const all = { ...$seenColours.get(), [name]: next };
  $seenColours.set(all);
  if (storage) storage.set(SEEN_KEY, all);
}
function isRecolour(theme) {
  const parts2 = theme && accentParts(theme.name);
  const colors = theme && theme.colors;
  return Boolean(parts2) && theme.accentOf === parts2.base && typeof theme.label === "string" && colors && ["background", "foreground", "primary"].every((key) => typeof colors[key] === "string");
}
function sanitizeRecolours(map) {
  const out = {};
  for (const [name, theme] of Object.entries(map)) if (isRecolour(theme) && theme.name === name) out[name] = theme;
  return out;
}
function rememberRecolour(theme) {
  if (!isRecolour(theme)) return false;
  const next = { ...$recolours.get(), [theme.name]: theme };
  $recolours.set(next);
  if (storage) storage.set(RECOLOURS_KEY, next);
  return true;
}
function forgetRecolour(name) {
  const next = { ...$recolours.get() };
  if (!next[name]) return;
  delete next[name];
  $recolours.set(next);
  if (storage) storage.set(RECOLOURS_KEY, next);
}
function isRecord(r) {
  return r && typeof r === "object" && typeof r.slug === "string" && r.slug.startsWith("aether-") && r.theme && r.theme.colors && r.scene && typeof r.scene.engine === "string";
}
function sanitizeSaved(saved) {
  const out = {};
  for (const [slug, r] of Object.entries(saved)) if (isRecord(r) && !presetMap[slug]) out[slug] = r;
  return out;
}
function updateSettings(patch) {
  const next = { ...$settings.get(), ...patch };
  $settings.set(next);
  if (storage) storage.set(SETTINGS_KEY, next);
}
function themeSettings(settings, slug) {
  const own = settings.perTheme && settings.perTheme[slug] || {};
  return {
    ...settings,
    touches: settings.touches !== false && own.touches !== false,
    chatSnow: typeof own.chatSnow === "boolean" ? own.chatSnow : settings.chatSnowAll === true ? true : null,
    frost: typeof own.frost === "boolean" ? own.frost : settings.frostAll === true ? true : null,
    weather: own.weather !== false,
    living: own.reactions === false && settings.living === "reactive" ? "ambient" : settings.living
  };
}
function updateThemeSettings(slug, patch) {
  const all = { ...$settings.get().perTheme || {} };
  all[slug] = { ...all[slug] || {}, ...patch };
  updateSettings({ perTheme: all });
}
function rememberRecords(records) {
  const next = { ...$saved.get() };
  let changed = false;
  for (const r of records || []) {
    if (!isRecord(r) || presetMap[r.slug]) continue;
    const prev = next[r.slug];
    if (!prev || prev.updated_at !== r.updated_at) {
      next[r.slug] = r;
      changed = true;
    }
  }
  if (changed) {
    $saved.set(next);
    if (storage) storage.set(SAVED_KEY, next);
  }
  return changed;
}
function forgetRecord(slug) {
  const next = { ...$saved.get() };
  if (!next[slug]) return;
  delete next[slug];
  $saved.set(next);
  if (storage) storage.set(SAVED_KEY, next);
}
function isAetherName(name) {
  return Boolean(slugIn($catalog.get(), name));
}
function previousTheme() {
  return storage && storage.get(PREVIOUS_KEY, "") || "";
}
function setPreviousTheme(name) {
  if (storage && name && !isAetherName(name)) storage.set(PREVIOUS_KEY, name);
}
function rememberReplaced(slug, replaced) {
  if (!storage || !slug || !replaced || replaced === slug) return;
  const map = storage.get(UNDO_KEY, {});
  const next = { ...map && typeof map === "object" ? map : {}, [slug]: replaced };
  const keys = Object.keys(next);
  for (const key of keys.slice(0, Math.max(0, keys.length - 60))) delete next[key];
  storage.set(UNDO_KEY, next);
}
function undoTarget(slug) {
  const map = storage && storage.get(UNDO_KEY, {}) || {};
  const target = map[slug];
  return target && target !== slug && target || previousTheme() || "nous";
}
function seenPending(id) {
  const seen = storage && storage.get(SEEN_PENDING_KEY, []) || [];
  return Array.isArray(seen) && seen.includes(id);
}
function markPendingSeen(id) {
  if (!storage) return;
  const seen = storage.get(SEEN_PENDING_KEY, []);
  const next = [...Array.isArray(seen) ? seen : [], id].slice(-20);
  storage.set(SEEN_PENDING_KEY, next);
}
function reducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
function effectiveMotion(settings) {
  if (settings.followReducedMotion && reducedMotion()) return "still";
  return settings.motion;
}
var QUALITY = {
  battery: { fps: 12, scale: 0.35 },
  balanced: { fps: 24, scale: 0.5 },
  high: { fps: 30, scale: 0.75 }
};

// desktop-src/clock.js
function parts(date, timeZone) {
  try {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || void 0,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    });
    const out = {};
    for (const p of fmt.formatToParts(date)) out[p.type] = p.value;
    return { year: +out.year, month: +out.month, day: +out.day, hour: +out.hour, minute: +out.minute };
  } catch {
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: date.getHours(), minute: date.getMinutes() };
  }
}
function dayOfYear(year, month, day) {
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 864e5);
}
function readClock(date = /* @__PURE__ */ new Date(), timeZone = "") {
  const p = parts(date, timeZone);
  const hour = p.hour + p.minute / 60;
  const utc = date.getUTCHours() + date.getUTCMinutes() / 60;
  let offset = hour - utc;
  if (offset > 14) offset -= 24;
  if (offset < -12) offset += 24;
  return { ...p, hour, utc, offset, doy: dayOfYear(p.year, p.month, p.day) };
}

// desktop-src/life.js
var FADE = { send: 1.5, tool: 1.3, done: 0.85, gust: 0.9, flash: 3.5 };
var EASE = { think: 2.4, stream: 3 };
var Life = class {
  constructor() {
    this.value = { send: 0, think: 0, tool: 0, stream: 0, done: 0, gust: 0, flash: 0 };
    this.target = { think: 0, stream: 0 };
    this.toolAt = 0;
    this.origin = null;
    this.sends = 0;
  }
  pulse(name, origin) {
    if (!(name in FADE)) return;
    this.value[name] = 1;
    if (origin) this.origin = origin;
    if (name === "send") {
      this.value.gust = 1;
      this.sends += 1;
    }
    if (name === "tool") {
      this.value.flash = Math.max(this.value.flash, 0.6);
      this.toolAt = Math.random() * 2 - 1;
    }
  }
  hold(name, on) {
    if (name in EASE) this.target[name] = on ? 1 : 0;
  }
  step(dt) {
    const v = this.value;
    for (const name in FADE) v[name] = Math.max(0, v[name] - dt * FADE[name]);
    for (const name in EASE) v[name] += (this.target[name] - v[name]) * Math.min(1, dt * EASE[name]);
  }
  quiet() {
    const v = this.value;
    return v.send + v.think + v.tool + v.stream + v.done + v.gust + v.flash < 1e-3;
  }
  reset() {
    for (const name in this.value) this.value[name] = 0;
    this.target.think = 0;
    this.target.stream = 0;
    this.origin = null;
  }
};
var life = new Life();
function watch(atom, fn) {
  if (!atom) return () => {
  };
  if (typeof atom.listen === "function") return atom.listen(fn);
  if (typeof atom.subscribe === "function") return atom.subscribe(fn);
  return () => {
  };
}
function busySessions(state) {
  const map = state.busyBySession && typeof state.busyBySession.get === "function" ? state.busyBySession.get() : null;
  if (map && typeof map === "object") return map;
  const focused = state.focusedSessionId && state.focusedSessionId.get();
  return state.busy && state.busy.get() ? { [focused || "focused"]: true } : {};
}
function wireLife(ctx, sdk2) {
  const state = sdk2.host && sdk2.host.state;
  if (!state) return;
  let was = busySessions(state);
  const read = () => {
    const now = busySessions(state);
    for (const id of Object.keys(now)) if (now[id] && !was[id]) life.pulse("send", id);
    was = { ...now };
    const any = Object.values(now).some(Boolean);
    const awaiting = Boolean(state.awaitingResponse && state.awaitingResponse.get());
    life.hold("think", any && (awaiting || !life.target.stream));
    if (!any) life.hold("stream", false);
  };
  const offs = [watch(state.busyBySession, read), watch(state.busy, read), watch(state.awaitingResponse, read)];
  const on = (type, fn) => {
    if (typeof ctx.onEvent === "function") ctx.onEvent(type, fn);
    else if (sdk2.host && typeof sdk2.host.onEvent === "function") offs.push(sdk2.host.onEvent(type, fn));
  };
  const sessionOf = (event) => event && (event.session_id || event.payload && event.payload.session_id) || null;
  on("message.start", (event) => {
    life.origin = sessionOf(event) || life.origin;
    life.hold("stream", true);
    life.hold("think", false);
  });
  on("tool.start", (event) => life.pulse("tool", sessionOf(event)));
  on("message.complete", (event) => {
    life.hold("stream", false);
    life.pulse("done", sessionOf(event));
    read();
  });
  ctx.onDispose(() => {
    for (const off of offs) off();
    life.reset();
  });
}

// desktop-src/surface.js
var COL = 3;
var FILL_SECONDS = 150;
var BLOW_SECONDS = 0.55;
var WIPE = 34;
var GRAVITY = 420;
var FLAKES = { battery: 0, balanced: 10, high: 18 };
var CALM = { send: 0, think: 0, gust: 0, done: 0 };
function hash(a, b) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function smooth(a, b, x) {
  const t2 = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t2 * t2 * (3 - 2 * t2);
}
function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < 3; i++) {
    s += a * valueNoise(x, y);
    x = x * 2.03 + 1.7;
    y = y * 2.03 + 9.2;
    a *= 0.5;
  }
  return s;
}
function hexToRgb2(hex) {
  const h = String(hex || "#ffffff").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}
function mixHex(a, b, t2) {
  const x = hexToRgb2(a);
  const y = hexToRgb2(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t2).toString(16).padStart(2, "0")).join("");
}
function rgba(hex, alpha) {
  return `rgba(${hexToRgb2(hex).join(", ")}, ${alpha})`;
}
function touchesFor(record, weather) {
  const own = record && record.scene && record.scene.touches || null;
  if (own) return { chatbox: own.chatbox_snow !== false, frost: Boolean(own.frost), icicles: Boolean(own.icicles), garland: Boolean(own.garland), color: own.snow_color || "", full: true };
  if (weather === "snow") return { chatbox: true, frost: false, icicles: false, garland: false, color: "", full: false };
  return null;
}
function snowColours(record, touches) {
  const light = record && record.appearance === "light";
  const colors = record && record.scene && record.scene.colors || [];
  const brightest = light ? "#ffffff" : colors[colors.length - 1] || "#ffffff";
  const snow = touches.color || (light ? "#ffffff" : mixHex(brightest, "#ffffff", 0.55));
  const deep = light ? colors[Math.min(2, colors.length - 1)] || "#8a94a8" : colors[Math.min(2, colors.length - 1)] || "#6070a0";
  return {
    snow,
    shade: light ? mixHex(mixHex(snow, "#9fb0c8", 0.45), deep, 0.18) : mixHex(touches.color || brightest, deep, 0.55),
    shadow: light ? rgba(mixHex(deep, "#1a2233", 0.5), 0.28) : "",
    rim: "#ffffff",
    light
  };
}
var Ledge = class {
  constructor(el, session) {
    this.el = el;
    this.session = session;
    this.n = 0;
    this.h = new Float32Array(0);
    this.pend = new Float32Array(0);
    this.cap = new Float32Array(0);
    this.left = 0;
    this.top = 0;
    this.width = 0;
    this.radius = 0;
    this.radiusAt = 0;
    this.visible = false;
    this.flakes = [];
  }
  findFrame() {
    const own = this.el.getBoundingClientRect();
    let best = this.el;
    let at = own;
    let node = this.el.parentElement;
    for (let k = 0; node && k < 7; k++, node = node.parentElement) {
      const b = node.getBoundingClientRect();
      if (b.width < own.width - 0.5 || b.width > own.width + 48 || b.top > own.top + 0.5 || own.top - b.top > 160) break;
      if (b.width > at.width + 0.5 && b.top > at.top - 0.5 && best !== this.el) break;
      best = node;
      at = b;
    }
    return best;
  }
  measure(now) {
    if (!this.radiusAt || now - this.radiusAt > 1e3) {
      this.frame = this.findFrame();
      const style = getComputedStyle(this.frame);
      this.radius = parseFloat(style.borderTopLeftRadius) || parseFloat(getComputedStyle(this.el).borderTopLeftRadius) || 0;
      this.radiusAt = now;
    }
    const r = (this.frame || this.el).getBoundingClientRect();
    this.visible = r.width > 40 && r.bottom > 0 && r.top < window.innerHeight;
    if (!this.visible) return;
    const box = this.stacked(r);
    this.radius = Math.min(box.width / 4, this.radius);
    this.left = box.left;
    this.top = box.top;
    if (Math.abs(box.width - this.width) > 0.5) this.resize(box.width);
  }
  stacked(r) {
    const box = { left: r.left, top: r.top, width: r.width };
    let node = this.frame || this.el;
    for (let depth = 0; depth < 6 && node.parentElement; depth++) {
      for (let sib = node.previousElementSibling; sib; sib = sib.previousElementSibling) {
        const b = sib.getBoundingClientRect();
        if (b.height < 3 || b.width < r.width * 0.5 || b.right < r.left || b.left > r.right) continue;
        if (sib.querySelector("h1, h2, h3")) break;
        if (b.bottom > box.top + 6 || b.bottom < box.top - 16 || b.height > window.innerHeight * 0.45) break;
        box.left = b.left;
        box.top = b.top;
        box.width = b.width;
      }
      node = node.parentElement;
      if (node.getBoundingClientRect().width > r.width + 24) break;
    }
    return box;
  }
  resize(width) {
    const n = Math.max(4, Math.round(width / COL) + 1);
    const old = this.h;
    const h = new Float32Array(n);
    for (let i = 0; i < n && old.length; i++) h[i] = old[Math.min(old.length - 1, Math.round(i / (n - 1) * (old.length - 1)))];
    this.n = n;
    this.h = h;
    this.pend = new Float32Array(n);
    this.width = width;
    const top = width < 260 ? 5.5 : width < 420 ? 7.5 : 9.5;
    this.cap = new Float32Array(n);
    const r = Math.max(this.radius, 6);
    for (let i = 0; i < n; i++) {
      const dx = Math.min(i * COL, width - i * COL);
      this.cap[i] = top * smooth(r * 0.15, r * 0.95 + 3, dx) * (0.8 + 0.2 * valueNoise(i * 0.09, 3.7));
    }
    for (let i = 0; i < n; i++) this.h[i] = Math.min(this.h[i], this.cap[i]);
  }
  base(i) {
    const dx = Math.min(i * COL, this.width - i * COL);
    const r = this.radius;
    if (dx >= r) return this.top;
    const k = r - dx;
    return this.top + r - Math.sqrt(Math.max(0, r * r - k * k));
  }
  fill(share, seed) {
    for (let i = 0; i < this.n; i++) this.h[i] = this.cap[i] * share * (0.86 + 0.14 * valueNoise(i * 0.21, seed));
  }
  colAt(x) {
    return Math.round((x - this.left) / COL);
  }
};
var Surface = class {
  constructor() {
    this.ctx = null;
    this.canvas = null;
    this.g = null;
    this.frostEl = null;
    this.ledges = /* @__PURE__ */ new Map();
    this.particles = [];
    this.frost = null;
    this.icicles = [];
    this.touches = null;
    this.colours = null;
    this.record = null;
    this.quality = "balanced";
    this.moving = true;
    this.reactive = false;
    this.w = 0;
    this.h = 0;
    this.dpr = 1;
    this.bandTop = 0;
    this.paneLeft = 0;
    this.paneRight = 0;
    this.typedAt = 0;
    this.lastPointer = { x: -1, y: -1, at: 0 };
    this.sends = life.sends;
    this.gone = null;
    this.wipeFrame = 0;
    this.dirty = true;
  }
  attach(ctx) {
    this.ctx = ctx;
  }
  mount(layer, before, frostEl) {
    this.frostEl = frostEl;
    this.layer = layer;
    if (this.canvas && this.canvas.isConnected) return;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "aether-surface";
    layer.insertBefore(this.canvas, before);
    this.g = this.canvas.getContext("2d");
    this.resize();
  }
  addLedge(key, el, session) {
    const ledge = new Ledge(el, session);
    const gone = this.gone;
    const now = performance.now();
    if (gone && session && now - gone.at < 4e3 && (!gone.session || now - (this.sentAt || -1e9) < 6e3)) ledge.carry = gone.h;
    this.gone = null;
    this.ledges.set(key, ledge);
    this.dirty = true;
    this.settle();
  }
  settle() {
    if (this.moving || !this.ctx) return;
    this.ctx.setTimeout(() => {
      this.step(0);
      if (this.frost) {
        this.frost.v.set(this.frost.target);
        this.frost.dirty = true;
      }
      this.draw();
    }, 60);
  }
  removeLedge(key) {
    const ledge = this.ledges.get(key);
    if (ledge && ledge.blow >= 0) this.stepBlow(ledge, BLOW_SECONDS);
    if (ledge && ledge.n && ledge.started) this.gone = { h: ledge.h, session: ledge.session, at: performance.now() };
    this.ledges.delete(key);
    this.dirty = true;
  }
  configure(record, settings, weather) {
    let touches = settings.touches !== false ? touchesFor(record, weather) : null;
    const bare = { chatbox: false, frost: false, icicles: false, garland: false, color: "", full: false };
    if (settings.chatSnow === true) touches = { ...bare, ...touches, chatbox: true };
    else if (settings.chatSnow === false && touches) touches = { ...touches, chatbox: false };
    if (settings.frost === true) touches = { ...bare, ...touches, frost: true };
    else if (settings.frost === false && touches) touches = { ...touches, frost: false };
    const changed = !this.record || !record || this.record.slug !== record.slug || Boolean(this.touches) !== Boolean(touches);
    this.record = record;
    this.touches = touches;
    this.colours = touches ? snowColours(record, touches) : null;
    this.quality = settings.quality || "balanced";
    this.reactive = settings.living === "reactive";
    if (this.canvas) this.canvas.style.display = touches ? "" : "none";
    if (this.layer) this.layer.toggleAttribute("data-frost", Boolean(touches && touches.frost));
    document.documentElement.toggleAttribute("data-aether-frost", Boolean(this.layer && touches && touches.frost));
    if (changed) {
      this.particles = [];
      this.frost = null;
      this.icicles = [];
      for (const ledge of this.ledges.values()) {
        ledge.width = 0;
        ledge.h = new Float32Array(0);
        ledge.started = false;
      }
    }
    this.dirty = true;
  }
  resize() {
    if (!this.canvas) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.measure();
    this.frost = null;
    this.icicles = [];
    this.dirty = true;
    this.settle();
  }
  measure() {
    const style = getComputedStyle(this.canvas);
    const px = (name) => parseFloat(style.getPropertyValue(name)) || 0;
    const side = this.frostRect();
    const left = Math.max(side ? side.right : 0, px("--global-nav-width"), side ? 0 : px("--workspace-left"));
    const right = this.w;
    this.measuredAt = performance.now();
    this.bandTop = px("--titlebar-band-height");
    if (Math.abs(left - this.paneLeft) < 2 && Math.abs(right - this.paneRight) < 2) return;
    this.paneLeft = left;
    this.paneRight = right;
    this.icicles = [];
  }
  cue() {
    return this.reactive ? life.value : CALM;
  }
  active() {
    return Boolean(this.touches && this.canvas);
  }
  typed(target) {
    this.typedAt = performance.now();
    this.touch(target);
  }
  touch(target) {
    if (!target || target.nodeType !== 1) return;
    for (const ledge of this.ledges.values()) {
      if (!(ledge.frame || ledge.el).contains(target)) continue;
      this.lastInput = { ledge, at: performance.now() };
      return;
    }
  }
  react(name, session) {
    if (!this.active() || name !== "send" || !this.touches.chatbox) return;
    const now = performance.now();
    const input = this.lastInput;
    this.blowAt = now;
    this.blowSession = session;
    this.blowLedge = input && now - input.at < 6e3 ? input.ledge : null;
  }
  blowsOn(ledge, now) {
    if (!this.blowAt || now - this.blowAt > 1600 || ledge.blowAt === this.blowAt) return false;
    const all = [...this.ledges.values()];
    const session = this.blowSession;
    if (session && all.some((other) => other.session === session)) return ledge.session === session;
    if (all.includes(this.blowLedge)) return ledge === this.blowLedge;
    return all.length === 1;
  }
  stepBlow(ledge, dt) {
    if (!(ledge.blow >= 0)) return;
    ledge.blow += dt;
    const reach = Math.floor(ledge.n * (1 - Math.min(1, ledge.blow / BLOW_SECONDS)));
    for (let i = ledge.blown - 1; i >= reach; i--) this.gust(ledge, i, 1 - i / ledge.n);
    ledge.blown = Math.min(ledge.blown, reach);
    if (ledge.blow >= BLOW_SECONDS) ledge.blow = -1;
  }
  gust(ledge, i, late) {
    const take = ledge.h[i] * 0.95;
    ledge.h[i] -= take;
    ledge.pend[i] = 0;
    if (take < 0.2) return;
    const x = ledge.left + i * COL;
    const y = ledge.base(i) - ledge.h[i];
    const lift = 0.55 + 0.45 * Math.min(1, take / 6);
    const count2 = Math.min(6, Math.ceil(take / 1.1));
    for (let k = 0; k < count2 && this.particles.length < 1400; k++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 3,
        y: y - Math.random() * take,
        vx: -(120 + Math.random() * 240) * (1 - 0.35 * late),
        vy: -(60 + Math.random() * 190) * lift,
        life: 0.9 + Math.random() * 1,
        r: 0.6 + Math.random() * 1.5,
        blow: true
      });
    }
  }
  throwSnow(x, y, vx, vy, count2) {
    for (let k = 0; k < count2 && this.particles.length < 1400; k++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 3,
        y: y + Math.random() * 2,
        vx: vx + (Math.random() - 0.5) * 60,
        vy: vy - Math.random() * 50,
        life: 1 + Math.random() * 0.6,
        r: 0.7 + Math.random() * 1.2
      });
    }
  }
  ledgeAt(x, y, above) {
    for (const ledge of this.ledges.values()) {
      if (!ledge.visible || x < ledge.left || x > ledge.left + ledge.width) continue;
      if (y > ledge.top - above && y < ledge.top + 6) return ledge;
    }
    return null;
  }
  burst(ledge, x, radius, push) {
    let moved = 0;
    for (let i = 0; i < ledge.n; i++) {
      const cx = ledge.left + i * COL;
      const d = Math.abs(cx - x);
      if (d > radius || ledge.h[i] < 0.3) continue;
      const share = smooth(radius, radius * 0.3, d);
      const take = ledge.h[i] * share;
      ledge.h[i] -= take;
      ledge.pend[i] = 0;
      moved += take;
      const up = -70 - Math.random() * 110;
      this.throwSnow(cx, ledge.base(i) - ledge.h[i], push + (cx - x) * 2.2, up, Math.min(4, Math.ceil(take / 1.6)));
    }
    return moved;
  }
  click(x, y) {
    if (!this.active()) return false;
    const ledge = this.ledgeAt(x, y, 30);
    if (!ledge) return false;
    return this.burst(ledge, x, 38, 0) > 0;
  }
  pointer(x, y) {
    const now = performance.now();
    const last = this.lastPointer;
    this.lastPointer = { x, y, at: now };
    if (!this.active() || last.x < 0) return;
    const dt = Math.max(1, now - last.at);
    const vx = (x - last.x) / dt;
    if (Math.abs(vx) > 0.6) {
      const ledge = this.ledgeAt(x, y, 20);
      if (ledge) {
        const from = Math.min(last.x, x);
        const to = Math.max(last.x, x);
        for (let px = from; px <= to; px += 10) this.burst(ledge, px, 12, vx * 260);
      }
    }
    if (this.frost) this.wipeFrost(last.x < 0 || now - last.at > 120 ? null : last, x, y);
  }
  step(dt) {
    if (!this.active()) return;
    const now = performance.now();
    const away = this.moving && this.steppedAt ? Math.min(3600, Math.max(0, (now - this.steppedAt) / 1e3 - dt)) : 0;
    this.steppedAt = this.moving ? now : 0;
    if (now - (this.measuredAt || 0) > 1e3) this.measure();
    if (life.sends !== this.sends) {
      this.sends = life.sends;
      this.sentAt = now;
      if (this.reactive && this.moving) this.react("send", life.origin);
    }
    for (const ledge of this.ledges.values()) {
      ledge.measure(now);
      if (!ledge.visible || !ledge.n) continue;
      if (!ledge.started) {
        ledge.started = true;
        const carry = ledge.carry;
        ledge.carry = null;
        if (carry && carry.length) {
          for (let i = 0; i < ledge.n; i++) ledge.h[i] = Math.min(ledge.cap[i], carry[Math.min(carry.length - 1, Math.round(i / Math.max(1, ledge.n - 1) * (carry.length - 1)))]);
        } else ledge.fill(0.95, hash(ledge.n, 7) * 40);
      }
      if (this.blowsOn(ledge, now)) {
        ledge.blowAt = this.blowAt;
        ledge.blow = 0;
        ledge.blown = ledge.n;
      }
      this.stepLedge(ledge, dt, away > 1 ? away : 0);
    }
    this.stepParticles(dt);
    this.stepFrost(away > 1 ? dt + away : dt);
    this.stepIcicles(away > 1 ? dt + away : dt, now);
  }
  stepLedge(ledge, dt, away = 0) {
    if (!this.touches.chatbox) return;
    this.stepBlow(ledge, dt);
    const grow = this.moving ? (dt + away) / FILL_SECONDS : 0;
    const h = ledge.h;
    const pend = ledge.pend;
    const cap = ledge.cap;
    for (let i = 0; i < ledge.n; i++) {
      const settle = Math.min(pend[i], dt * 5);
      pend[i] -= settle;
      h[i] = Math.min(cap[i], h[i] + settle + cap[i] * grow * (0.4 + 1.2 * valueNoise(i * 0.27, 1.3)));
    }
    for (let i = 0; i < ledge.n - 1; i++) {
      const d = h[i] - h[i + 1];
      if (d > 1.1) {
        const m = (d - 1.1) * 0.5;
        h[i] -= m;
        h[i + 1] += m;
      } else if (d < -1.1) {
        const m = (-d - 1.1) * 0.5;
        h[i + 1] -= m;
        h[i] += m;
      }
    }
    for (let i = 0; i < ledge.n; i++) h[i] = Math.min(h[i], cap[i]);
    this.stepFlakes(ledge, dt);
  }
  stepFlakes(ledge, dt) {
    const want = this.moving ? Math.round((FLAKES[this.quality] ?? 10) * Math.min(1.6, ledge.width / 520)) : 0;
    const flakes = ledge.flakes;
    while (flakes.length < want) flakes.push(this.newFlake(ledge, true));
    if (flakes.length > want) flakes.length = want;
    const wind = 10 + 26 * this.cue().gust;
    for (const f of flakes) {
      f.ph += dt;
      f.x += (Math.sin(f.ph * 1.4 + f.seed) * 9 + wind * 0.4) * dt;
      f.y += f.vy * dt;
      const i = ledge.colAt(f.x);
      if (i < 0 || i >= ledge.n) {
        Object.assign(f, this.newFlake(ledge, false));
        continue;
      }
      if (f.y >= ledge.base(i) - ledge.h[i] - 0.5) {
        for (let k = -1; k <= 1; k++) if (i + k >= 0 && i + k < ledge.n) ledge.pend[i + k] += k ? 0.06 : 0.16;
        Object.assign(f, this.newFlake(ledge, false));
      }
    }
  }
  newFlake(ledge, anywhere) {
    return {
      x: ledge.left + Math.random() * ledge.width,
      y: ledge.top - (anywhere ? 10 + Math.random() * 150 : 110 + Math.random() * 60),
      vy: 16 + Math.random() * 16,
      ph: Math.random() * 6,
      seed: Math.random() * 6,
      r: 0.7 + Math.random() * 0.9
    };
  }
  stepParticles(dt) {
    const keep = [];
    for (const p of this.particles) {
      p.vy += (p.blow ? GRAVITY * 0.45 : GRAVITY) * dt;
      p.vx *= Math.pow(p.blow ? 0.35 : 0.5, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.y > this.h) continue;
      if (p.vy > 0 && p.life < 1.1 && !p.blow) {
        const ledge = this.ledgeAt(p.x, p.y, 2);
        if (ledge) {
          const i = ledge.colAt(p.x);
          if (i >= 0 && i < ledge.n && p.y >= ledge.base(i) - ledge.h[i]) {
            ledge.pend[i] += 0.3;
            continue;
          }
        }
      }
      keep.push(p);
    }
    this.particles = keep;
  }
  frostRect() {
    if (!this.frostEl || !this.frostEl.isConnected) return null;
    const r = this.frostEl.getBoundingClientRect();
    return r.width > 20 && r.height > 20 ? r : null;
  }
  buildFrost(rect) {
    const cs = 4;
    const cols = Math.ceil(rect.width / cs);
    const rows = Math.ceil(rect.height / cs);
    const f = { cs, cols, rows, rect, v: new Float32Array(cols * rows), target: new Float32Array(cols * rows), deep: new Float32Array(cols * rows), hold: new Float32Array(cols * rows) };
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i / cols;
        const y = j / rows;
        const edge = Math.min(Math.min(x, 1 - x) * 1.6, Math.min(y, 1 - y) * 1.1);
        const grain = fbm(i * 0.23, j * 0.23) * 0.9 + 0.35;
        f.target[j * cols + i] = Math.min(1, Math.max(0, grain - edge * 2.6));
        f.deep[j * cols + i] = Math.min(0.92, Math.max(0, grain - edge * 1.05));
      }
    }
    f.age = 0;
    f.dirty = true;
    f.drift = 0;
    f.tint = this.colours && this.colours.light ? [196, 212, 236] : [255, 255, 255];
    if (this.touches.full) f.v.set(f.target.map((t2) => t2 * 0.85));
    f.mask = document.createElement("canvas");
    f.mask.width = cols;
    f.mask.height = rows;
    f.mctx = f.mask.getContext("2d");
    f.image = f.mctx.createImageData(cols, rows);
    f.tex = document.createElement("canvas");
    f.tmp = document.createElement("canvas");
    f.tex.width = f.tmp.width = Math.ceil(rect.width);
    f.tex.height = f.tmp.height = Math.ceil(rect.height);
    const tc = f.tex.getContext("2d");
    tc.strokeStyle = this.colours && this.colours.light ? "rgba(92,116,156,0.9)" : "rgba(255,255,255,0.9)";
    tc.lineWidth = 1;
    const fern = (x, y, a, len, depth) => {
      if (depth > 5 || len < 3) return;
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len;
      tc.globalAlpha = 0.14 + 0.07 * (5 - depth);
      tc.beginPath();
      tc.moveTo(x, y);
      tc.lineTo(x2, y2);
      tc.stroke();
      const forks = 2 + Math.floor(Math.random() * 2);
      for (let q = 0; q < forks; q++) {
        const at = 0.3 + Math.random() * 0.6;
        fern(x + (x2 - x) * at, y + (y2 - y) * at, a + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5), len * 0.55, depth + 1);
      }
    };
    for (let q = 0; q < 70; q++) {
      const side = Math.random();
      const w = rect.width;
      const h = rect.height;
      if (side < 0.3) fern(0, Math.random() * h, (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0);
      else if (side < 0.6) fern(w, Math.random() * h, Math.PI + (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0);
      else if (side < 0.85) fern(Math.random() * w, h, -Math.PI / 2 + (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0);
      else fern(Math.random() * w, 0, Math.PI / 2 + (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0);
    }
    tc.globalAlpha = 1;
    tc.globalCompositeOperation = "copy";
    tc.filter = "blur(0.6px)";
    tc.drawImage(f.tex, 0, 0);
    tc.filter = "none";
    tc.globalCompositeOperation = "source-over";
    return f;
  }
  stepFrost(dt) {
    if (!this.touches.frost) {
      this.frost = null;
      return;
    }
    const rect = this.frostRect();
    if (!rect) {
      this.frost = null;
      return;
    }
    const f = this.frost;
    if (!f || Math.abs(f.rect.width - rect.width) > 1 || Math.abs(f.rect.height - rect.height) > 1) this.frost = this.buildFrost(rect);
    else f.rect = rect;
    const fr = this.frost;
    const typing = performance.now() - this.typedAt < 1500 ? 1 : 0;
    const keep = 1 - 0.7 * typing;
    const up = Math.min(1, dt * 0.29);
    const down = Math.min(1, dt * 1.4);
    fr.age += dt;
    const reach = Math.min(1, fr.age / 90);
    let moved = 0;
    for (let i = 0; i < fr.v.length; i++) {
      const target = (fr.target[i] + (fr.deep[i] - fr.target[i]) * reach) * keep;
      if (fr.hold[i] > 0) {
        fr.hold[i] -= dt;
        if (fr.v[i] <= target) continue;
      }
      const step = (target - fr.v[i]) * (fr.v[i] < target ? up : down);
      fr.v[i] += step;
      moved = Math.max(moved, Math.abs(step));
    }
    fr.drift += moved;
    if (fr.drift > 4e-3) fr.dirty = true;
  }
  wipeFrost(from, x, y) {
    const f = this.frost;
    const ax = (from ? from.x : x) - f.rect.left;
    const ay = (from ? from.y : y) - f.rect.top;
    const bx = x - f.rect.left;
    const by = y - f.rect.top;
    if (Math.max(ax, bx) < -WIPE || Math.max(ay, by) < -WIPE || Math.min(ax, bx) > f.rect.width + WIPE || Math.min(ay, by) > f.rect.height + WIPE) return;
    const cs = f.cs;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - WIPE) / cs));
    const i1 = Math.min(f.cols - 1, Math.ceil((Math.max(ax, bx) + WIPE) / cs));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - WIPE) / cs));
    const j1 = Math.min(f.rows - 1, Math.ceil((Math.max(ay, by) + WIPE) / cs));
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy;
    let touched = false;
    for (let j = j0; j <= j1; j++) {
      const py = (j + 0.5) * cs;
      for (let i = i0; i <= i1; i++) {
        const px = (i + 0.5) * cs;
        const t2 = len ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
        const d = Math.hypot(px - ax - dx * t2, py - ay - dy * t2) / WIPE;
        if (d >= 1) continue;
        const k = 1 - smooth(0.4, 1, d);
        const c = j * f.cols + i;
        if (f.v[c] > 0.01) touched = true;
        f.v[c] *= 1 - k;
        f.hold[c] = Math.max(f.hold[c], 10 * Math.min(1, k * 2));
      }
    }
    if (touched) {
      f.dirty = true;
      this.paint();
    }
  }
  paint() {
    if (this.wipeFrame) return;
    this.wipeFrame = requestAnimationFrame(() => {
      this.wipeFrame = 0;
      this.draw();
    });
  }
  stepIcicles(dt, now) {
    if (!this.touches.icicles || this.paneRight - this.paneLeft < 80) {
      this.icicles = [];
      return;
    }
    if (!this.icicles.length) {
      for (let x = this.paneLeft + 14; x < this.paneRight - 14; x += 12 + Math.random() * 16) {
        this.icicles.push({ x, max: 3 + Math.random() * 11, len: this.touches.full ? 2 + Math.random() * 6 : 0, w: 1.6 + Math.random() * 2.2, drip: Math.random() * 9 });
      }
    }
    for (const c of this.icicles) {
      c.len += (c.max - c.len) * Math.min(1, dt * 0.08);
      c.drip -= dt;
      if (this.moving && c.drip < 0 && c.len > c.max * 0.8) {
        this.particles.push({ x: c.x, y: this.bandTop + c.len, vx: 0, vy: 20, life: 1.2, r: 0.8, drop: true });
        c.drip = 7 + Math.random() * 12;
      }
    }
  }
  draw() {
    const g = this.g;
    if (!g) return;
    g.clearRect(0, 0, this.w, this.h);
    if (!this.active()) return;
    const c = this.colours;
    this.drawFrost();
    for (const ledge of this.ledges.values()) {
      if (!ledge.visible || !ledge.n) continue;
      g.fillStyle = c.snow;
      g.globalAlpha = 0.85;
      for (const f of ledge.flakes) {
        g.beginPath();
        g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      this.drawPile(ledge);
    }
    for (const p of this.particles) {
      g.globalAlpha = Math.min(1, p.life * 1.3);
      g.fillStyle = p.drop ? c.shade : c.snow;
      if (p.drop) g.fillRect(p.x - 0.7, p.y, 1.4, 3);
      else {
        g.beginPath();
        g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    this.drawIcicles();
    this.drawGarland();
  }
  drawPile(ledge) {
    const g = this.g;
    const c = this.colours;
    const h = ledge.h;
    let tallest = 0;
    for (let i = 0; i < ledge.n; i++) tallest = Math.max(tallest, h[i]);
    if (tallest < 0.35) return;
    const x = (i) => ledge.left + Math.min(i * COL, ledge.width);
    const top = (i) => ledge.base(i) - h[i];
    g.beginPath();
    g.moveTo(x(0), ledge.base(0));
    g.lineTo(x(0), top(0));
    for (let i = 1; i < ledge.n; i++) {
      const mx = (x(i - 1) + x(i)) / 2;
      const my = (top(i - 1) + top(i)) / 2;
      g.quadraticCurveTo(x(i - 1), top(i - 1), mx, my);
    }
    g.lineTo(x(ledge.n - 1), top(ledge.n - 1));
    for (let i = ledge.n - 1; i >= 0; i--) g.lineTo(x(i), ledge.base(i));
    g.closePath();
    const gradient = g.createLinearGradient(0, ledge.top - tallest, 0, ledge.top + 1);
    gradient.addColorStop(0, c.snow);
    gradient.addColorStop(0.55, c.snow);
    gradient.addColorStop(1, c.shade);
    g.fillStyle = gradient;
    if (c.shadow) {
      g.save();
      g.shadowColor = c.shadow;
      g.shadowBlur = 5;
      g.shadowOffsetY = -1;
      g.fill();
      g.restore();
    } else g.fill();
    if (c.light) return this.drawSparkles(ledge);
    g.save();
    g.clip();
    g.lineWidth = 1.1;
    g.strokeStyle = "rgba(255,255,255,0.8)";
    g.beginPath();
    let pen = false;
    for (let i = 0; i < ledge.n; i++) {
      if (h[i] < 0.9) {
        pen = false;
        continue;
      }
      if (!pen) g.moveTo(x(i), top(i) + 0.55);
      else g.lineTo(x(i), top(i) + 0.55);
      pen = true;
    }
    g.stroke();
    g.restore();
    this.drawSparkles(ledge);
  }
  drawSparkles(ledge) {
    const g = this.g;
    const h = ledge.h;
    const x = (i) => ledge.left + Math.min(i * COL, ledge.width);
    const top = (i) => ledge.base(i) - h[i];
    const t2 = performance.now() / 1e3;
    g.fillStyle = this.colours.light ? rgba(this.colours.shadow ? "#8fa6c4" : "#ffffff", 0.9) : this.colours.rim;
    for (let i = 2; i < ledge.n - 2; i++) {
      if (h[i] < 2 || hash(i, Math.floor(t2 * 2.2 + i * 0.37)) < 0.985) continue;
      const sx = x(i);
      const sy = top(i) + 1;
      g.globalAlpha = 0.45 + 0.45 * Math.sin(t2 * 9 + i);
      g.fillRect(sx - 0.5, sy - 1.5, 1, 3);
      g.fillRect(sx - 1.5, sy - 0.5, 3, 1);
    }
    g.globalAlpha = 1;
  }
  softFrost(f) {
    const { cols, rows } = f;
    const a = f.soft || (f.soft = new Float32Array(cols * rows));
    const b = f.blur || (f.blur = new Float32Array(cols * rows));
    for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, f.v[i]));
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < rows; j++) {
        const r = j * cols;
        for (let i = 0; i < cols; i++) b[r + i] = (a[r + Math.max(0, i - 1)] + a[r + i] + a[r + Math.min(cols - 1, i + 1)]) / 3;
      }
      for (let j = 0; j < rows; j++) {
        const up = Math.max(0, j - 1) * cols;
        const r = j * cols;
        const dn = Math.min(rows - 1, j + 1) * cols;
        for (let i = 0; i < cols; i++) a[r + i] = (b[up + i] + b[r + i] + b[dn + i]) / 3;
      }
    }
    return a;
  }
  composeFrost(f) {
    f.dirty = false;
    f.drift = 0;
    const d = f.image.data;
    const soft = this.softFrost(f);
    let any = 0;
    for (let i = 0; i < soft.length; i++) {
      const a = Math.round(soft[i] * 255);
      d[i * 4] = f.tint[0];
      d[i * 4 + 1] = f.tint[1];
      d[i * 4 + 2] = f.tint[2];
      d[i * 4 + 3] = a;
      any |= a;
    }
    f.empty = !any;
    if (f.empty) return;
    f.mctx.putImageData(f.image, 0, 0);
    const tc = f.tmp.getContext("2d");
    tc.globalCompositeOperation = "source-over";
    tc.clearRect(0, 0, f.tmp.width, f.tmp.height);
    tc.imageSmoothingEnabled = true;
    tc.globalAlpha = this.colours.light ? 0.5 : 0.4;
    tc.drawImage(f.mask, 0, 0, f.tmp.width, f.tmp.height);
    tc.globalAlpha = 1;
    tc.drawImage(f.tex, 0, 0);
    tc.globalCompositeOperation = "destination-in";
    tc.drawImage(f.mask, 0, 0, f.tmp.width, f.tmp.height);
    tc.globalCompositeOperation = "source-over";
  }
  drawFrost() {
    const f = this.frost;
    if (!f) return;
    if (f.dirty) this.composeFrost(f);
    if (f.empty) return;
    this.g.globalAlpha = this.colours.light ? 0.8 : 0.72;
    this.g.drawImage(f.tmp, f.rect.left, f.rect.top);
    this.g.globalAlpha = 1;
  }
  drawIcicles() {
    if (!this.icicles.length) return;
    const g = this.g;
    g.fillStyle = this.colours.light ? "rgba(150,170,210,0.85)" : "rgba(220,235,255,0.75)";
    for (const c of this.icicles) {
      if (c.len < 0.5) continue;
      g.beginPath();
      g.moveTo(c.x - c.w, this.bandTop);
      g.lineTo(c.x + c.w, this.bandTop);
      g.lineTo(c.x, this.bandTop + c.len);
      g.closePath();
      g.fill();
    }
  }
  drawGarland() {
    if (!this.touches.garland) return;
    const g = this.g;
    const left = this.paneLeft + 8;
    const right = this.paneRight - 8;
    if (right - left < 120) return;
    const top = this.bandTop + 2;
    const swags = Math.max(3, Math.round((right - left) / 260));
    const span = (right - left) / swags;
    const sag = Math.min(26, span * 0.12);
    const t2 = performance.now() / 1e3;
    const sway = Math.sin(t2 * 0.7) * 1.2 + this.cue().gust * 3;
    const at = (k, u) => {
      const x0 = left + k * span;
      return [x0 + u * span, top + 4 * sag * u * (1 - u) + sway * Math.sin(u * Math.PI)];
    };
    g.lineCap = "round";
    for (let k = 0; k < swags; k++) {
      for (let j = 0; j < 3; j++) {
        g.strokeStyle = j === 0 ? "rgba(14,40,26,0.95)" : j === 1 ? "rgba(32,84,52,0.9)" : "rgba(70,130,80,0.55)";
        g.lineWidth = 6 - j * 2;
        g.beginPath();
        for (let u = 0; u <= 1.001; u += 0.05) {
          const [x, y] = at(k, u);
          if (u === 0) g.moveTo(x, y - j * 0.6);
          else g.lineTo(x, y - j * 0.6);
        }
        g.stroke();
      }
      g.strokeStyle = "rgba(60,120,72,0.8)";
      g.lineWidth = 1;
      for (let n = 1; n < 18; n++) {
        const u = n / 18;
        const [x, y] = at(k, u);
        const a = hash(k * 31 + n, 3) * Math.PI * 2;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 4);
        g.stroke();
      }
      const [px, py] = at(k, 0);
      g.fillStyle = "#b8323a";
      g.beginPath();
      g.arc(px, py + 2, 3.2, 0, Math.PI * 2);
      g.fill();
    }
    const bulbs = ["#ffcd42", "#ff6b5a", "#7fd3ff", "#fff3c4", "#9be38a"];
    const count2 = swags * 6;
    const thinking = this.cue().think > 0.25;
    for (let i = 0; i < count2; i++) {
      const k = Math.floor(i / 6);
      const u = (i % 6 + 0.5) / 6;
      const [x, y] = at(k, u);
      const on = thinking ? (i + Math.floor(t2 * 9)) % 5 < 2 : hash(i, Math.floor(t2 * 0.9 + i * 0.13)) > 0.25;
      const flash = this.cue().done;
      const colour = bulbs[i % bulbs.length];
      g.strokeStyle = "rgba(20,30,20,0.9)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y + 1);
      g.lineTo(x, y + 5);
      g.stroke();
      if (on || flash > 0.2) {
        g.globalAlpha = 0.22 + 0.25 * flash;
        g.fillStyle = colour;
        g.beginPath();
        g.arc(x, y + 9, 10, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }
      g.fillStyle = on || flash > 0.2 ? colour : rgba(colour, 0.35);
      g.beginPath();
      g.ellipse(x, y + 9, 2.6, 4, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  dispose() {
    if (this.wipeFrame) cancelAnimationFrame(this.wipeFrame);
    this.wipeFrame = 0;
    if (this.canvas) this.canvas.remove();
    document.documentElement.removeAttribute("data-aether-frost");
    this.canvas = null;
    this.g = null;
    this.frost = null;
    this.particles = [];
    this.icicles = [];
  }
};
var surface = new Surface();

// desktop-src/weather.js
var WEATHER_KINDS = ["clear", "snow", "rain", "storm"];
var SUITS = {
  planet: ["clear", "snow", "rain", "storm"],
  skyline: ["clear", "rain", "snow", "storm"],
  aurora: ["clear", "snow"],
  summit: ["clear", "snow"],
  temple: ["clear", "snow"],
  moonsea: ["clear", "rain", "snow"],
  clouds: ["clear", "rain", "storm", "snow"],
  sakura: ["clear", "rain"],
  horizon: ["clear", "rain"],
  wings: ["clear", "snow"],
  tides: ["clear", "rain", "storm"],
  dunes: ["clear"],
  blackhole: ["clear"],
  rain: ["clear"],
  embers: ["clear"],
  nebula: ["clear"],
  gradient: ["clear"],
  starfield: ["clear"],
  streaks: ["clear"],
  constellation: ["clear"],
  marble: ["clear"],
  plasma: ["clear"],
  radiance: ["clear"],
  svg: ["clear"],
  hearth: ["clear"],
  drift: ["snow"],
  pines: ["clear", "snow"],
  lanterns: ["clear", "snow"],
  fireworks: ["clear", "snow"],
  cabin: ["clear", "snow"],
  yule: ["clear", "snow"]
};
function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function allowedWeather(scene) {
  const own = scene && scene.weather && Array.isArray(scene.weather.allow) ? scene.weather.allow.filter((k) => WEATHER_KINDS.includes(k)) : null;
  if (own && own.length) return own;
  return SUITS[scene && scene.engine] || ["clear"];
}
function pickWeather(scene, slug, clock, seasonal = true) {
  const allow = allowedWeather(scene);
  const own = scene && scene.weather && scene.weather.default;
  if (own && own !== "auto" && allow.includes(own)) return own;
  const roll = hashString(`${slug}:${clock.year}:${clock.doy}`);
  const winter = clock.month === 12 || clock.month <= 2;
  if (seasonal && winter && allow.includes("snow") && roll < 0.6) return "snow";
  const wet = allow.filter((k) => k !== "clear" && k !== "snow");
  if (!wet.length || roll < 0.7) return "clear";
  return wet[Math.floor((roll - 0.7) / 0.3 * wet.length) % wet.length];
}
var REACTIONS = ["auto", "gust", "surge", "ripple", "flare", "glint", "spark", "bloom", "breathe", "flicker", "wave"];
function reactionIds(scene) {
  const own = scene && scene.living || {};
  return ["send", "thinking", "tool", "done"].map((event) => Math.max(0, REACTIONS.indexOf(own[event] || "auto")));
}

// desktop-src/backdrop.js
var LAYER_ID = "aether-backdrop";
var STYLE_ID = "aether-backdrop-style";
var ATTR = "data-aether-backdrop";
var GLASS_ATTR = "data-aether-glass";
var FROST_SIDES = ["left", "right"];
var GLASS_DIALS = [["--aether-tint-k", "glassTint"], ["--aether-blur-k", "glassBlur"], ["--aether-shine-k", "glassShine"]];
var GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .16 0 0 0 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`;
var CALM_LIFE = { send: 0, think: 0, tool: 0, done: 0, stream: 0, gust: 0, flash: 0 };
var STILL_TIME = 23.7;
var STRENGTH = {
  calm: { tint: 1.18, focus: 1.6 },
  balanced: { tint: 1, focus: 1 },
  vivid: { tint: 0.7, focus: 0 }
};
var CSS = `
:root[${ATTR}] {
  background-color: transparent !important;
  --ui-chat-surface-background: transparent;
  --ui-sidebar-surface-background: transparent;
  --ui-editor-surface-background: transparent;
  --ui-terminal-surface-background: var(--ui-bg-chrome);
}
:root[${ATTR}] body { background: transparent !important; }
:root[${ATTR}] [data-contrib-shell],
:root[${ATTR}] :has([data-contrib-shell]) { background-color: transparent !important; }
:root[${ATTR}] [data-glass-opaque] {
  --ui-chat-surface-background: var(--ui-bg-chrome);
  --ui-editor-surface-background: var(--ui-bg-chrome);
  --ui-sidebar-surface-background: var(--ui-bg-sidebar);
}
:root[${ATTR}] [data-glass-raised] {
  --ui-chat-surface-background: color-mix(in srgb, var(--ui-bg-chrome) 94%, transparent);
  --ui-sidebar-surface-background: color-mix(in srgb, var(--ui-bg-sidebar) 94%, transparent);
  --ui-editor-surface-background: var(--ui-bg-chrome);
}
/* Desktop's redesigned shell (html[data-shell='portal']) paints its own artwork on every canvas painter
   and veils its panels over it. An Aether theme takes the artwork's place: through the redesign's own
   tokens the art, its ground and its veils go clear, so the scene shows where the artwork was and the
   panels keep their geometry, type and edges. What must still cover (a sheet, a cover inside a
   conversation) keeps an opaque fill in the theme's own colours, and a page body keeps a near-opaque
   one, as Desktop's Glass mode gives raised content. */
:root[${ATTR}][data-shell='portal'] {
  --artwork-paint: linear-gradient(transparent);
  --artwork-stage-noise: linear-gradient(transparent) !important;
  --artwork-panel-noise: linear-gradient(transparent);
  --portal-surface-canvas: transparent !important;
  --portal-surface-stage-veil: transparent !important;
  --portal-surface-stage-veil-conversation: transparent !important;
  --portal-sidebar-panel-background: transparent;
  --portal-page-sidebar-background: transparent;
  --portal-surface-stage: var(--ui-bg-chrome);
  --portal-sidebar-background: var(--ui-bg-sidebar, var(--ui-bg-chrome));
}
:root[${ATTR}][data-shell='portal'] [data-glass-raised] {
  --artwork-veil: color-mix(in srgb, var(--ui-bg-chrome) 94%, transparent);
}
/* The redesign's navy family (the composer card, the agent cards, the chrome tiles, settings cards) is
   Nous's brand blue under black. Under an Aether theme those take the theme's own surfaces, so nothing
   navy floats over a sunset. The brand accent (selection, badges, primary buttons) stays the one
   Desktop's Appearance settings give it. */
:root[${ATTR}][data-shell='portal'] {
  --portal-composer-fill: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 94%, transparent);
  --portal-surface-chrome: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 70%, transparent);
  --portal-rail-fill: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 70%, transparent);
  --portal-settings-card: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 72%, transparent);
  --portal-surface-collection: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 72%, transparent);
}
/* Agent cards wear the redesign's light-mode finish on every theme: a hairline of the theme's accent
   round the open card (a faint one round the others), the card's CRT texture shimmering through its
   fill, and a soft glow of the accent under it. Light keeps its white cards, tinted by the accent;
   dark takes the theme's own surfaces, never navy. */
:root[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-rule: color-mix(in srgb, var(--ui-accent) 24%, transparent);
  --portal-sidebar-agent-rule-open: var(--ui-accent);
  --portal-sidebar-agent-shadow: 0 0 18px -6px color-mix(in srgb, var(--ui-accent) 55%, transparent);
}
:root[${ATTR}][data-shell='portal']:not(.dark) {
  --portal-sidebar-agent-fill: color-mix(in srgb, var(--ui-accent) 8%, color-mix(in srgb, #fff 80%, transparent));
  --portal-sidebar-agent-fill-open: var(--portal-sidebar-agent-fill);
}
:root.dark[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-fill: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 62%, transparent);
  --portal-sidebar-agent-fill-open: color-mix(in srgb, var(--ui-accent) 24%, color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 80%, transparent));
}
:root.dark[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 color-mix(in oklab, #fff 11%, transparent),
    inset 0 -10px 14px -12px color-mix(in srgb, var(--ui-accent) 18%, transparent),
    0 4px 10px -8px rgb(0 0 0 / 0.5);
}
:root.dark[${ATTR}][data-shell='portal'][data-portal-sidebar='rows'] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 color-mix(in oklab, #fff 10%, transparent),
    inset 0 -6px 8px -7px color-mix(in srgb, var(--ui-accent) 18%, transparent);
}
:root.dark[${ATTR}][data-shell='portal'] [data-active-agent] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 color-mix(in oklab, #fff 15%, transparent),
    inset 0 -12px 16px -12px color-mix(in srgb, var(--ui-accent) 34%, transparent),
    0 6px 16px -10px color-mix(in srgb, var(--ui-accent) 50%, transparent);
}
:root:not(.dark)[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 #fff,
    inset 0 -12px 16px -12px color-mix(in srgb, var(--ui-accent) 16%, transparent),
    0 4px 12px -8px color-mix(in srgb, var(--ui-accent) 50%, transparent);
}
:root[${ATTR}][data-shell='portal'][${GLASS_ATTR}='vivid'] {
  --portal-composer-fill: color-mix(in srgb, var(--ui-bg-chrome) 90%, transparent);
}
#${LAYER_ID} {
  position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; contain: strict;
  background: var(--ui-bg-chrome);
}
#${LAYER_ID} > .aether-scene {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover;
  opacity: 0; transition: opacity 600ms cubic-bezier(0.22, 1, 0.36, 1);
}
#${LAYER_ID} > .aether-scene[data-ready] { opacity: 1; }
#${LAYER_ID} > .aether-scene[data-leaving] { transition: none; }
#${LAYER_ID} > .aether-scene[data-slow] { transition-duration: 2600ms; }
#${LAYER_ID} > canvas.aether-scene[data-crisp] { image-rendering: pixelated; }
#${LAYER_ID} > .aether-surface {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none;
}
#${LAYER_ID} > .aether-veil {
  position: absolute; inset: 0;
  /* Calm edges for the title bar and status bar (small, dimmer text), the focus area behind the
     conversation column, then the even veil the readability floor is computed against. */
  background:
    linear-gradient(to bottom, color-mix(in srgb, var(--ui-bg-chrome) 70%, transparent) 0, transparent 56px),
    linear-gradient(to top, color-mix(in srgb, var(--ui-bg-chrome) 82%, transparent) 0, transparent 64px),
    radial-gradient(ellipse 62% 78% at 52% 54%,
      color-mix(in srgb, var(--ui-bg-chrome) var(--aether-focus, 30%), transparent), transparent 72%),
    color-mix(in srgb, var(--ui-bg-chrome) var(--aether-tint, 60%), transparent);
  transition: background 400ms ease;
}
/* Glass under the side panels: a blur of the scene, lifted a little in colour, under the theme's
   sidebar colour kept at the strength's share and a matte grain. Light from the top corner blooms in
   it and the edge facing the conversation catches the light in a thin-film shimmer drawn from the
   theme's accent. Now and then a broad soft light drifts down the pane and the rim lights where it
   crosses, and a faint light follows the pointer across the glass and along its rim. The tint, blur
   and shine settings scale all of it. */
:root[${GLASS_ATTR}] {
  --aether-keep-base: 58%;
  --aether-blur-base: 18px;
  --aether-glass-keep: min(97%, calc(var(--aether-keep-base) * var(--aether-tint-k, 1)));
  --aether-glass-blur: calc(var(--aether-blur-base) * var(--aether-blur-k, 1));
  --aether-glass-lift: 1.2;
  --aether-glass-shine: 9%;
  --aether-glass-rim: 38%;
  --aether-glass-tint: color-mix(in srgb, var(--ui-bg-sidebar, var(--ui-bg-chrome)) var(--aether-glass-keep), transparent);
  --aether-glass-grain: ${GRAIN} 0 0 / 160px repeat;
  --aether-lamp-colour: var(--aether-film-b);
  --aether-lamp: 14%;
  --aether-lamp-rim: 80%;
  --aether-film-a: #fff;
  --aether-film-b: #fff;
  --aether-film-c: #fff;
  --aether-bloom-a: min(100%, calc(var(--aether-glass-shine) * var(--aether-shine-k, 1)));
  --aether-rim-a: min(100%, calc(var(--aether-glass-rim) * var(--aether-shine-k, 1)));
  --aether-glass-bloom: linear-gradient(162deg, color-mix(in oklab, var(--aether-film-b) var(--aether-bloom-a), transparent) 0, transparent 30%);
  --aether-glass-edge: linear-gradient(to bottom,
    color-mix(in oklab, var(--aether-film-a) var(--aether-rim-a), transparent),
    color-mix(in oklab, var(--aether-film-b) var(--aether-rim-a), transparent) 36%,
    color-mix(in oklab, var(--aether-film-c) var(--aether-rim-a), transparent) 72%,
    color-mix(in oklab, var(--aether-film-a) var(--aether-rim-a), transparent));
}
@supports (color: oklch(from red l c h)) {
  :root[${GLASS_ATTR}] {
    --aether-film-a: oklch(from var(--ui-accent, #9db8e0) 0.9 0.12 calc(h + 60));
    --aether-film-b: oklch(from var(--ui-accent, #9db8e0) 0.92 0.1 h);
    --aether-film-c: oklch(from var(--ui-accent, #9db8e0) 0.9 0.12 calc(h - 70));
  }
}
:root[${GLASS_ATTR}='calm'] { --aether-keep-base: 72%; }
:root[${GLASS_ATTR}='vivid'] { --aether-keep-base: 42%; }
/* On a light theme the veil under the glass already holds text to the theme's contrast floor, so the
   glass adds only a breath of colour and a lighter blur: the scene stays in view, softened, its
   colours lifted, the way a pane of glass shows a garden. */
:root:not(.dark)[${GLASS_ATTR}] {
  --aether-lamp-colour: #fff;
  --aether-lamp: 40%;
  --aether-lamp-rim: 100%;
  --aether-keep-base: 14%;
  --aether-blur-base: 6px;
  --aether-glass-lift: 1.4;
  --aether-glass-shine: 20%;
  --aether-glass-rim: 75%;
}
:root:not(.dark)[${GLASS_ATTR}='calm'] { --aether-keep-base: 30%; }
:root:not(.dark)[${GLASS_ATTR}='vivid'] { --aether-keep-base: 6%; }
#${LAYER_ID} > .aether-frost {
  position: absolute; top: 0; bottom: 0; display: none; pointer-events: none; overflow: hidden;
  background: var(--aether-glass-bloom), var(--aether-glass-grain), var(--aether-glass-tint);
  -webkit-backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift));
  backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift));
}
#${LAYER_ID}[data-battery] > .aether-frost { -webkit-backdrop-filter: none; backdrop-filter: none; }
:root[${GLASS_ATTR}] #${LAYER_ID} > .aether-frost, #${LAYER_ID}[data-frost] > .aether-frost { display: block; }
:root[data-aether-frost] .portal-sidebar-head { -webkit-app-region: no-drag !important; }
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost { background: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost::before,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost::after,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost > .aether-glint,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost > .aether-lamp { display: none; }
#${LAYER_ID} > .aether-frost[data-side='left'] { left: 0; width: var(--workspace-left, 0px); }
#${LAYER_ID} > .aether-frost[data-side='right'] { right: 0; width: var(--workspace-right, 0px); }
/* The lit edge: a hairline of the shimmer where the glass meets the conversation, and its glow
   fading back into the pane. Its colours repeat every 640px, so they can flow along it without a
   seam. */
#${LAYER_ID} > .aether-frost::after {
  content: ''; position: absolute; top: 0; right: 0; width: 26px; height: calc(100% + 640px);
  background: var(--aether-glass-edge) right top / 1px 640px repeat-y, var(--aether-glass-edge) 0 0 / 100% 640px repeat-y;
  -webkit-mask-image: linear-gradient(to left, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
  mask-image: linear-gradient(to left, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
}
#${LAYER_ID} > .aether-frost[data-side='right']::after {
  right: auto; left: 0;
  background-position: left top, 0 0;
  -webkit-mask-image: linear-gradient(to right, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
  mask-image: linear-gradient(to right, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
}
/* The pointer's light: a soft glow on the glass under the pointer and a brighter one on its rim. */
#${LAYER_ID} > .aether-frost > .aether-glint,
#${LAYER_ID} > .aether-frost > .aether-lamp > i {
  position: absolute; left: 0; top: 0; border-radius: 50%; pointer-events: none; will-change: transform;
  opacity: 0; transition: opacity 600ms ease;
}
#${LAYER_ID} > .aether-frost > .aether-glint {
  width: 460px; height: 460px; margin: -230px 0 0 -230px;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--aether-lamp-colour) min(100%, calc(var(--aether-lamp) * var(--aether-shine-k, 1))), transparent), transparent);
}
#${LAYER_ID} > .aether-frost > .aether-lamp {
  position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
#${LAYER_ID} > .aether-frost > .aether-lamp > i {
  width: 300px; height: 300px; margin: -150px 0 0 -150px;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--aether-lamp-colour) min(100%, calc(var(--aether-lamp-rim) * var(--aether-shine-k, 1))), transparent), transparent);
}
#${LAYER_ID}[data-glass-motion] > .aether-frost[data-lit] > .aether-glint,
#${LAYER_ID}[data-glass-motion] > .aether-frost[data-lit] > .aether-lamp > i { opacity: 1; }
@keyframes aether-edge-flow {
  from { transform: translate3d(0, -640px, 0); }
  to { transform: translate3d(0, 0, 0); }
}
#${LAYER_ID}[data-glass-motion] { --aether-edge-time: 16s; }
#${LAYER_ID}[data-glass-motion='calm'] { --aether-edge-time: 32s; }
#${LAYER_ID}[data-glass-motion] > .aether-frost::after {
  animation: aether-edge-flow var(--aether-edge-time) linear infinite;
}
#${LAYER_ID}[data-paused] > .aether-frost::after { animation-play-state: paused; }
/* In the redesign the panels paint the tint and the grain themselves (its sidebar, a page's nav, the
   side tool panes all read one panel token), and the frost under the chat sidebar is only the blur,
   fitted to its panel: between the destination rail and the main pane, under the title band, with
   the workspace frame's rounded corners. The rails stay clear canvas. The frost is there only while
   the redesign says its chat sidebar is docked at the window's start and no page covers the chat,
   and it takes the sidebar's own width token. The panel itself carries the rim and the sheen, so
   they stay crisp over its tint; dark and light glass each take their own, from the theme's own
   appearance, so a recolour that turns a theme dark turns its glass dark too. */
:root[${GLASS_ATTR}][data-shell='portal'] {
  --portal-sidebar-panel-background: var(--aether-glass-tint);
  --artwork-panel-noise: var(--aether-glass-grain);
  --aether-keep-base: 58%;
  --aether-blur-base: 24px;
  --aether-glass-lift: 1.3;
  --aether-pane-bright: 1;
  --aether-rim-hi: color-mix(in oklab, var(--aether-film-b) min(100%, calc(30% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-mid: color-mix(in oklab, var(--aether-film-b) min(100%, calc(8% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-lo: color-mix(in oklab, var(--aether-film-c) min(100%, calc(12% * var(--aether-shine-k, 1))), transparent);
  --aether-pane-sheen: color-mix(in oklab, #fff min(100%, calc(4% * var(--aether-shine-k, 1))), transparent);
}
:root[${GLASS_ATTR}='calm'][data-shell='portal'] { --aether-keep-base: 72%; }
:root[${GLASS_ATTR}='vivid'][data-shell='portal'] { --aether-keep-base: 44%; }
:root:not(.dark)[${GLASS_ATTR}][data-shell='portal'] {
  --aether-keep-base: 34%;
  --aether-blur-base: 20px;
  --aether-glass-lift: 1.3;
  --aether-pane-bright: 1.02;
  --aether-rim-hi: color-mix(in oklab, #fff min(100%, calc(85% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-mid: color-mix(in oklab, #fff min(100%, calc(40% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-lo: color-mix(in oklab, #000 min(100%, calc(8% * var(--aether-shine-k, 1))), transparent);
  --aether-pane-sheen: color-mix(in oklab, #fff min(100%, calc(22% * var(--aether-shine-k, 1))), transparent);
}
:root:not(.dark)[${GLASS_ATTR}='calm'][data-shell='portal'] { --aether-keep-base: 50%; }
:root:not(.dark)[${GLASS_ATTR}='vivid'][data-shell='portal'] { --aether-keep-base: 20%; }
:root[${GLASS_ATTR}][data-shell='portal'] #${LAYER_ID} > .aether-frost {
  background: none;
  -webkit-backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift)) brightness(var(--aether-pane-bright));
  backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift)) brightness(var(--aether-pane-bright));
}
:root[${GLASS_ATTR}][data-shell='portal'] #${LAYER_ID}[data-battery] > .aether-frost { -webkit-backdrop-filter: none; backdrop-filter: none; }
:root[data-shell='portal'] #${LAYER_ID} > .aether-frost::after { display: none; }
:root[data-shell='portal']:not([data-sessions-docked]) #${LAYER_ID} > .aether-frost,
:root[data-shell='portal'][data-route-covered] #${LAYER_ID} > .aether-frost { display: none; }
:root[data-shell='portal'] #${LAYER_ID} > .aether-frost[data-side='left'] {
  left: var(--global-nav-width, 0px);
  top: var(--titlebar-band-height, 0px);
  bottom: var(--portal-workspace-inset-bottom, 0px);
  width: var(--portal-panel-width, max(0px, calc(var(--workspace-left, 0px) - var(--global-nav-width, 0px))));
  border-radius: var(--portal-radius-frame, var(--portal-panel-radius, 0px)) 0 0 var(--portal-radius-frame, var(--portal-panel-radius, 0px));
}
:root[data-shell='portal'] #${LAYER_ID} > .aether-frost[data-side='right'] { display: none; }
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar { isolation: isolate; }
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::before,
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::after {
  content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  border-radius: var(--portal-radius-frame, var(--portal-panel-radius, 0px)) 0 0 var(--portal-radius-frame, var(--portal-panel-radius, 0px));
}
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::before {
  padding: 1px;
  background: linear-gradient(162deg, var(--aether-rim-hi) 0, var(--aether-rim-mid) 16%, transparent 42%, transparent 72%, var(--aether-rim-lo) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::after {
  background: linear-gradient(to bottom, var(--aether-pane-sheen), transparent 160px);
}
@media (prefers-reduced-motion: reduce) {
  #${LAYER_ID} > .aether-scene { transition: none; }
}
`;
var Backdrop = class {
  constructor() {
    this.record = null;
    this.key = "";
    this.layer = null;
    this.style = null;
    this.scene = null;
    this.renderer = null;
    this.loop = null;
    this.time = STILL_TIME;
    this.spin = STILL_TIME;
    this.windDrift = STILL_TIME * 0.3;
    this.gustDrift = 0;
    this.lastNow = 0;
    this.settings = null;
    this.ctx = null;
    this.offResize = null;
    this.offPointer = null;
    this.offClick = null;
    this.offBlur = null;
    this.offFocus = null;
    this.mode = -1;
    this.clicksOn = false;
    this.clock = readClock();
    this.clockAt = 0;
    this.weather = "clear";
    this.onResize = () => {
      this.resize();
      surface.resize();
    };
    this.onKey = (event) => surface.typed(event.target);
    this.pointerTarget = { x: -1, y: -1, at: 0 };
    this.pointerNow = { x: -1, y: -1, s: 0, vx: 0, vy: 0 };
    this.clickX = new Float32Array(CLICK_SLOTS);
    this.clickY = new Float32Array(CLICK_SLOTS);
    this.clickAt = new Float64Array(CLICK_SLOTS);
    this.clickNext = 0;
    this.onClick = (event) => {
      surface.touch(event.target);
      if (surface.click(event.clientX, event.clientY) && this.settings && effectiveMotion(this.settings) === "still") surface.draw();
      if (!this.clicksOn) return;
      const i = this.clickNext;
      this.clickNext = (i + 1) % CLICK_SLOTS;
      this.clickX[i] = event.clientX;
      this.clickY[i] = event.clientY;
      this.clickAt[i] = performance.now();
    };
    this.onFocusChange = () => {
      if (this.layer) this.layer.toggleAttribute("data-paused", Boolean(this.settings && this.settings.pauseUnfocused) && !document.hasFocus());
    };
    this.onPointer = (event) => {
      surface.pointer(event.clientX, event.clientY);
      this.light(event.clientX, event.clientY);
      this.pointerTarget = { x: event.clientX, y: event.clientY, at: performance.now() };
      if (this.pointerNow.x < 0) this.pointerNow = { x: event.clientX, y: event.clientY, s: 0, vx: 0, vy: 0 };
    };
  }
  light(x, y) {
    this.lightAt = { x, y };
    if (this.lightFrame || !this.lamps) return;
    this.lightFrame = requestAnimationFrame(() => {
      this.lightFrame = 0;
      const at = this.lightAt;
      for (const lamp of this.lamps) {
        const r = lamp.frost.getBoundingClientRect();
        const lit = r.width > 20 && at.x > r.left - 64 && at.x < r.right + 64 && at.y > r.top - 64 && at.y < r.bottom + 64;
        lamp.frost.toggleAttribute("data-lit", lit);
        if (!lit) continue;
        const move = `translate3d(${at.x - r.left}px, ${at.y - r.top}px, 0)`;
        lamp.glint.style.transform = move;
        lamp.dot.style.transform = move;
      }
    });
  }
  /** Listeners and timers go through ctx so the plugin host retires them on unload. */
  attach(ctx) {
    this.ctx = ctx;
    surface.attach(ctx);
  }
  show(record, all) {
    const settings = themeSettings(all, record.slug);
    const key = `${record.slug}:${record.updated_at}:${JSON.stringify(settings)}`;
    if (key === this.key && this.layer) return;
    const sceneChanged = !this.record || this.record.slug !== record.slug || this.record.updated_at !== record.updated_at;
    this.key = key;
    this.record = record;
    this.settings = settings;
    this.mount();
    const glass = record.scene.glass || {};
    const strength = STRENGTH[settings.strength] || STRENGTH.balanced;
    const tint = Math.min(0.95, (glass.tint ?? 0.6) * strength.tint);
    const focus = Math.min(0.9, (glass.focus ?? 0.3) * strength.focus);
    this.layer.style.setProperty("--aether-tint", `${Math.round(tint * 100)}%`);
    this.layer.style.setProperty("--aether-focus", `${Math.round(focus * 100)}%`);
    this.layer.toggleAttribute("data-battery", settings.quality === "battery");
    const glassMotion = effectiveMotion(settings);
    if (glassMotion === "still" || settings.quality === "battery") this.layer.removeAttribute("data-glass-motion");
    else this.layer.setAttribute("data-glass-motion", glassMotion === "calm" ? "calm" : "full");
    const rootStyle = document.documentElement.style;
    for (const [name, key2] of GLASS_DIALS) {
      const value = settings[key2];
      rootStyle.setProperty(name, String(typeof value === "number" && Number.isFinite(value) ? Math.min(2, Math.max(0, value)) : 1));
    }
    this.onFocusChange();
    if (settings.sidebarGlass === false) document.documentElement.removeAttribute(GLASS_ATTR);
    else document.documentElement.setAttribute(GLASS_ATTR, STRENGTH[settings.strength] ? settings.strength : "balanced");
    this.clock = readClock();
    this.clockAt = performance.now();
    this.weather = settings.living === "off" || !settings.weather ? "clear" : pickWeather(record.scene, record.slug, this.clock, settings.seasonal !== false);
    surface.configure(record, settings, this.weather);
    if (sceneChanged || !this.scene) this.buildScene(record.scene);
    this.mode = modeIndex(settings, record.scene.engine);
    this.clicksOn = this.mode >= 0 && settings.quality !== "battery";
    if (!this.clicksOn) this.clickAt.fill(0);
    this.restartLoop();
  }
  mount() {
    if (!this.style || !this.style.isConnected) {
      this.style = document.createElement("style");
      this.style.id = STYLE_ID;
      this.style.textContent = CSS;
      document.head.appendChild(this.style);
    }
    if (!this.layer || !this.layer.isConnected) {
      this.layer = document.createElement("div");
      this.layer.id = LAYER_ID;
      this.layer.setAttribute("aria-hidden", "true");
      const veil = document.createElement("div");
      veil.className = "aether-veil";
      this.layer.append(veil);
      this.lamps = [];
      for (const side of FROST_SIDES) {
        const frost = document.createElement("div");
        frost.className = "aether-frost";
        frost.setAttribute("data-side", side);
        const glint = document.createElement("div");
        glint.className = "aether-glint";
        const lamp = document.createElement("div");
        lamp.className = "aether-lamp";
        const dot = document.createElement("i");
        lamp.append(dot);
        frost.append(glint, lamp);
        this.layer.append(frost);
        this.lamps.push({ frost, glint, dot });
        if (side === "left") this.frostLeft = frost;
      }
      document.body.prepend(this.layer);
      surface.mount(this.layer, null, this.frostLeft);
      this.offKey = this.ctx ? this.ctx.addEventListener(window, "keydown", this.onKey, { passive: true, capture: true }) : null;
      this.offResize = this.ctx ? this.ctx.addEventListener(window, "resize", this.onResize) : null;
      this.offPointer = this.ctx ? this.ctx.addEventListener(window, "pointermove", this.onPointer, { passive: true }) : null;
      this.offClick = this.ctx ? this.ctx.addEventListener(window, "pointerdown", this.onClick, { passive: true, capture: true }) : null;
      this.offBlur = this.ctx ? this.ctx.addEventListener(window, "blur", this.onFocusChange) : null;
      this.offFocus = this.ctx ? this.ctx.addEventListener(window, "focus", this.onFocusChange) : null;
    }
    document.documentElement.setAttribute(ATTR, "");
  }
  buildScene(scene) {
    const slow = Boolean(this.slowNext);
    this.slowNext = false;
    this.retireScene(slow ? 3e3 : 900);
    const finish = scene.finish && scene.finish.style || "none";
    let node;
    if (scene.engine === "svg" && finish === "none" && svgLooksSafe(scene.svg)) {
      node = document.createElement("img");
      node.alt = "";
      node.decoding = "async";
      node.onload = () => node.setAttribute("data-ready", "");
      node.src = svgDataUrl(scene.svg);
    } else {
      node = document.createElement("canvas");
      const renderer = new SceneRenderer(node);
      if (renderer.ok) {
        try {
          renderer.setScene(scene);
          this.renderer = renderer;
        } catch (error) {
          console.warn("[aether] scene failed to compile, using a gradient", error);
          renderer.dispose();
        }
      }
      if (!this.renderer) {
        node = document.createElement("div");
        node.style.background = cssFallback(scene);
        node.setAttribute("data-ready", "");
      } else if (finish === "dither" || finish === "pixel") {
        node.setAttribute("data-crisp", "");
      }
    }
    node.className = "aether-scene";
    if (slow) node.setAttribute("data-slow", "");
    this.layer.insertBefore(node, this.layer.querySelector(".aether-veil"));
    this.scene = node;
    this.time = STILL_TIME;
    this.spin = STILL_TIME;
    this.windDrift = STILL_TIME * 0.3;
    this.gustDrift = 0;
    if (this.renderer) this.renderer.setDrift(this.windDrift, this.gustDrift);
    this.resize();
  }
  resize() {
    if (!this.renderer || !this.settings) return;
    const q = QUALITY[this.settings.quality] || QUALITY.balanced;
    this.renderer.resize(window.innerWidth, window.innerHeight, q.scale);
    this.paintOnce();
  }
  paintOnce() {
    if (this.renderer && this.renderer.draw(this.time, this.spin)) this.scene.setAttribute("data-ready", "");
  }
  restartLoop() {
    if (this.loop) this.loop.dispose();
    this.loop = null;
    if (!this.renderer) return;
    const motion = effectiveMotion(this.settings);
    const q = QUALITY[this.settings.quality] || QUALITY.balanced;
    const speed = (this.record.scene.speed ?? 1) * (motion === "calm" ? 0.45 : 1);
    surface.moving = motion !== "still";
    if (motion === "still" || speed === 0) {
      this.paintOnce();
      surface.step(0);
      surface.draw();
      if (this.record.scene.engine === "svg" && this.ctx) this.ctx.setTimeout(() => this.paintOnce(), 300);
      return;
    }
    const fps = motion === "calm" ? Math.min(15, q.fps) : q.fps;
    this.lastNow = 0;
    this.loop = makeLoop((now) => {
      const dt = this.lastNow ? Math.min(0.25, (now - this.lastNow) / 1e3) : 0;
      this.lastNow = now;
      this.time += dt * speed;
      this.stepPointer(dt);
      this.stepLife(dt, dt * speed);
      const v = life.value;
      const boost = this.settings.living === "reactive" ? 240 * v.send * v.send + 4 * v.think + 40 * v.tool + 30 * v.done : 0;
      this.spin += dt * speed * (1 + boost);
      surface.step(dt);
      surface.draw();
      if (this.renderer && this.renderer.draw(this.time, this.spin)) this.scene.setAttribute("data-ready", "");
    }, fps, Boolean(this.settings.pauseUnfocused));
  }
  /** Hand the current scene off to fade out under the new one, then free it. */
  retireScene(after = 900) {
    if (this.loop) this.loop.dispose();
    this.loop = null;
    const node = this.scene;
    const renderer = this.renderer;
    this.scene = null;
    this.renderer = null;
    if (!node) return;
    node.setAttribute("data-leaving", "");
    const free = () => {
      node.remove();
      if (renderer) renderer.dispose();
    };
    if (this.ctx) this.ctx.setTimeout(free, after);
    else free();
  }
  stepPointer(dt) {
    if (!this.renderer) return;
    const now = performance.now();
    const enabled = this.mode >= 0;
    const fresh = now - this.pointerTarget.at < 2200;
    const want = enabled && fresh && this.pointerTarget.x >= 0 ? 1 : 0;
    const p = this.pointerNow;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const px = p.x;
    const py = p.y;
    p.x += (this.pointerTarget.x - p.x) * 0.14;
    p.y += (this.pointerTarget.y - p.y) * 0.14;
    p.s += (want - p.s) * (want ? 0.08 : 0.03);
    if (dt > 0 && px >= 0) {
      const k = Math.max(1, h) * dt;
      p.vx += ((p.x - px) / k - p.vx) * 0.3;
      p.vy += (-(p.y - py) / k - p.vy) * 0.3;
      const m = Math.hypot(p.vx, p.vy);
      if (m > 1.4) {
        p.vx *= 1.4 / m;
        p.vy *= 1.4 / m;
      }
    }
    this.renderer.setPointer(p.x, p.y, p.s < 2e-3 ? 0 : p.s, w, h);
    this.renderer.setInteraction(this.mode, p.vx, p.vy);
    for (let i = 0; i < CLICK_SLOTS; i++) {
      const at = this.clickAt[i];
      this.renderer.setClick(i, this.clickX[i], this.clickY[i], at ? (now - at) / 1e3 : 99, w, h);
    }
  }
  stepLife(dt, ds = 0) {
    if (!this.renderer || !this.settings || !this.record) return;
    const living = this.settings.living || "off";
    if (living === "off") {
      this.renderer.setLife(CALM_LIFE, 0);
      this.renderer.setClock(12, 0, 0, false);
      this.renderer.setWeather(0, 0, 0);
      return;
    }
    const now = performance.now();
    if (now - this.clockAt > 6e4) {
      this.clock = readClock();
      this.clockAt = now;
    }
    life.step(dt);
    if (this.weather === "storm" && Math.random() < dt / 9) life.value.flash = 1;
    const ids = reactionIds(this.record.scene);
    this.renderer.setReactions(ids[0], ids[1], ids[2], ids[3]);
    if (living === "reactive") this.renderer.setLife(life.value, life.toolAt);
    else this.renderer.setLife({ ...CALM_LIFE, flash: life.value.flash }, 0);
    const c = this.clock;
    const declination = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (c.doy - 81) / 365);
    this.renderer.setClock(c.hour, declination, c.offset, true);
    const own = this.record.scene.weather || {};
    const density = typeof own.density === "number" ? own.density : 0.12;
    const wind = 0.3 + 0.2 * Math.sin(this.time * 0.05);
    this.renderer.setWeather(WEATHER_KINDS.indexOf(this.weather), density, wind);
    this.windDrift += ds * wind;
    if (living === "reactive") this.gustDrift += ds * life.value.gust;
    this.renderer.setDrift(this.windDrift, this.gustDrift);
  }
  disposeScene() {
    if (this.loop) this.loop.dispose();
    this.loop = null;
    if (this.renderer) this.renderer.dispose();
    this.renderer = null;
    if (this.scene) this.scene.remove();
    this.scene = null;
  }
  hide() {
    this.disposeScene();
    if (this.lightFrame) cancelAnimationFrame(this.lightFrame);
    this.lightFrame = 0;
    if (this.layer) this.layer.remove();
    if (this.style) this.style.remove();
    if (this.offResize) this.offResize();
    if (this.offPointer) this.offPointer();
    if (this.offClick) this.offClick();
    if (this.offBlur) this.offBlur();
    if (this.offFocus) this.offFocus();
    if (this.offKey) this.offKey();
    surface.dispose();
    document.documentElement.removeAttribute(ATTR);
    document.documentElement.removeAttribute(GLASS_ATTR);
    for (const [name] of GLASS_DIALS) document.documentElement.style.removeProperty(name);
    this.offResize = null;
    this.offPointer = null;
    this.offClick = null;
    this.offBlur = null;
    this.offFocus = null;
    this.offKey = null;
    this.layer = null;
    this.style = null;
    this.record = null;
    this.key = "";
  }
};
var backdrop = new Backdrop();

// locales/ar.json
var ar_default = {
  common: {
    on: "\u0645\u0641\u0639\u0651\u0644",
    off: "\u0645\u062A\u0648\u0642\u0641",
    undo: "\u062A\u0631\u0627\u062C\u0639",
    apply: "\u062A\u0637\u0628\u064A\u0642",
    gallery: "\u0627\u0644\u0645\u0639\u0631\u0636",
    cancel: "\u0625\u0644\u063A\u0627\u0621",
    resume: "\u0627\u0633\u062A\u0626\u0646\u0627\u0641",
    settings: "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",
    customise: "\u062A\u062E\u0635\u064A\u0635",
    onNow: "\u0645\u0641\u0639\u0651\u0644 \u0627\u0644\u0622\u0646",
    delete: "\u062D\u0630\u0641"
  },
  parts: {
    morning: "\u0627\u0644\u0635\u0628\u0627\u062D",
    evening: "\u0627\u0644\u0645\u0633\u0627\u0621",
    night: "\u0627\u0644\u0644\u064A\u0644"
  },
  chip: {
    aria: "\u0633\u0645\u0629 Aether: {name}",
    allSettings: "\u0643\u0644 \u0625\u0639\u062F\u0627\u062F\u0627\u062A Aether",
    paused: "\u0627\u0644\u062C\u062F\u0648\u0644 \u0645\u062A\u0648\u0642\u0641 \u0645\u0624\u0642\u062A\u064B\u0627 \u062D\u062A\u0649 {time}",
    next: "\u0633\u0645\u0629 {part} \u0639\u0646\u062F {time}"
  },
  notice: {
    isOn: "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 {name}",
    motion: "\u0627\u0644\u062D\u0631\u0643\u0629: {mode}",
    inComposer: "\u0637\u0644\u0628\u0643 \u0641\u064A \u0645\u0631\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628\u0629: \u0627\u0636\u063A\u0637 Enter \u0644\u0625\u0631\u0633\u0627\u0644\u0647 \u0625\u0644\u0649 Hermes."
  },
  appearance: {
    title: "\u0633\u0645\u0627\u062A \u062D\u064A\u0629",
    isOn: "{name} \u0645\u0641\u0639\u0651\u0644\u0629.",
    desc: "\u0645\u0634\u0627\u0647\u062F \u0645\u062A\u062D\u0631\u0643\u0629 \u0645\u0646 Aether\u060C \u0623\u0648 \u0627\u0637\u0644\u0628 \u0645\u0646 Hermes \u0623\u0646 \u064A\u0631\u0633\u0645 \u0633\u0645\u062A\u0643 \u0627\u0644\u062E\u0627\u0635\u0629.",
    open: "\u0641\u062A\u062D \u0627\u0644\u0645\u0639\u0631\u0636",
    motion: "\u0627\u0644\u062D\u0631\u0643\u0629"
  },
  palette: {
    gallery: "Aether: \u0641\u062A\u062D \u0645\u0639\u0631\u0636 \u0627\u0644\u0633\u0645\u0627\u062A",
    off: "Aether: \u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u062E\u0644\u0641\u064A\u0629",
    motion: "Aether: \u062A\u0628\u062F\u064A\u0644 \u0627\u0644\u062D\u0631\u0643\u0629 (\u0643\u0627\u0645\u0644\u0629\u060C \u0647\u0627\u062F\u0626\u0629\u060C \u062B\u0627\u0628\u062A\u0629)",
    schedule: "Aether: \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A...",
    resume: "Aether: \u0627\u0633\u062A\u0626\u0646\u0627\u0641 \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A",
    describe: "Aether: \u0648\u0635\u0641 \u0633\u0645\u0629 \u062C\u062F\u064A\u062F\u0629..."
  },
  prompt: {
    make: "\u0627\u0635\u0646\u0639 \u0644\u064A \u0633\u0645\u0629 Aether \u0644\u0640 Hermes Desktop: {want}",
    draft: "\u0627\u0635\u0646\u0639 \u0644\u064A \u0633\u0645\u0629 Aether \u0644\u0640 Hermes Desktop: "
  },
  settings: {
    motion: {
      title: "\u0627\u0644\u062D\u0631\u0643\u0629",
      desc: "\u0627\u0644\u0643\u0627\u0645\u0644\u0629 \u062A\u062D\u0631\u0651\u0643 \u0627\u0644\u0645\u0634\u0647\u062F \u0628\u0627\u0644\u062C\u0648\u062F\u0629 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629 \u0623\u062F\u0646\u0627\u0647. \u0627\u0644\u0647\u0627\u062F\u0626\u0629 \u0623\u0628\u0637\u0623 \u0648\u0623\u062E\u0641. \u0627\u0644\u062B\u0627\u0628\u062A\u0629 \u062A\u0631\u0633\u0645 \u0625\u0637\u0627\u0631\u064B\u0627 \u0648\u0627\u062D\u062F\u064B\u0627 \u062B\u0645 \u062A\u062A\u0648\u0642\u0641.",
      full: "\u0643\u0627\u0645\u0644\u0629",
      calm: "\u0647\u0627\u062F\u0626\u0629",
      still: "\u062B\u0627\u0628\u062A\u0629"
    },
    living: {
      title: "\u0645\u0634\u0627\u0647\u062F \u062D\u064A\u0629",
      desc: "\u0645\u062A\u0648\u0642\u0641 \u064A\u064F\u0628\u0642\u064A \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u0643\u0645\u0627 \u0647\u064A \u062A\u0645\u0627\u0645\u064B\u0627. \u0627\u0644\u0623\u062C\u0648\u0627\u0621 \u062A\u0636\u064A\u0641 \u0627\u0644\u0637\u0642\u0633 \u0648\u062A\u062A\u0628\u0639 \u0633\u0627\u0639\u062A\u0643. \u0627\u0644\u062A\u0641\u0627\u0639\u0644 \u064A\u0633\u062A\u062C\u064A\u0628 \u0623\u064A\u0636\u064B\u0627 \u0644\u0645\u0627 \u064A\u0641\u0639\u0644\u0647 Hermes: \u0647\u0628\u0651\u0629 \u0631\u064A\u062D \u0639\u0646\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644\u060C \u0648\u062A\u0645\u0648\u0651\u062C \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u062A\u0641\u0643\u064A\u0631\u060C \u0648\u0648\u0645\u064A\u0636 \u0639\u0646\u062F \u0648\u0635\u0648\u0644 \u0627\u0644\u0631\u062F.",
      off: "\u0645\u062A\u0648\u0642\u0641",
      ambient: "\u0627\u0644\u0623\u062C\u0648\u0627\u0621",
      reactive: "\u0627\u0644\u062A\u0641\u0627\u0639\u0644"
    },
    touches: {
      label: "\u062B\u0644\u062C \u0648\u0635\u0642\u064A\u0639 \u0639\u0644\u0649 \u0627\u0644\u062A\u0637\u0628\u064A\u0642",
      desc: "\u062B\u0644\u062C \u064A\u062A\u0631\u0627\u0643\u0645 \u0639\u0644\u0649 \u0645\u0631\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628\u0629\u060C \u0648\u0635\u0642\u064A\u0639 \u0639\u0644\u0649 \u0632\u062C\u0627\u062C \u0627\u0644\u0634\u0631\u064A\u0637 \u0627\u0644\u062C\u0627\u0646\u0628\u064A\u060C \u0648\u062F\u0644\u0627\u064A\u0627\u062A \u062C\u0644\u064A\u062F \u062A\u062D\u062A \u0634\u0631\u064A\u0637 \u0627\u0644\u0639\u0646\u0648\u0627\u0646\u060C \u0641\u064A \u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062A\u064A \u062A\u062D\u062A\u0648\u064A\u0647\u0627. \u0627\u0646\u0642\u0631 \u0639\u0644\u0649 \u0627\u0644\u062B\u0644\u062C \u0644\u0625\u0633\u0642\u0627\u0637\u0647\u060C \u0623\u0648 \u0645\u0631\u0651\u0631 \u0641\u0648\u0642\u0647 \u0644\u0645\u0633\u062D\u0647."
    },
    chatSnow: {
      label: "\u062B\u0644\u062C \u0639\u0644\u0649 \u0645\u0631\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628\u0629 \u0641\u064A \u0643\u0644 \u0627\u0644\u0633\u0645\u0627\u062A",
      desc: "\u064A\u062C\u0639\u0644 \u0627\u0644\u062B\u0644\u062C \u064A\u062A\u0633\u0627\u0642\u0637 \u0648\u064A\u062A\u0631\u0627\u0643\u0645 \u0639\u0644\u0649 \u0645\u0631\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628\u0629 \u0623\u064A\u0627 \u0643\u0627\u0646\u062A \u0627\u0644\u0633\u0645\u0629. \u0648\u064A\u0645\u0643\u0646 \u0644\u0643\u0644 \u0633\u0645\u0629 \u0625\u064A\u0642\u0627\u0641\u0647 \u0645\u0646 \u062A\u062E\u0635\u064A\u0635."
    },
    frostAll: {
      label: "\u0635\u0642\u064A\u0639 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u064A\u0637 \u0627\u0644\u062C\u0627\u0646\u0628\u064A \u0641\u064A \u0643\u0644 \u0627\u0644\u0633\u0645\u0627\u062A",
      desc: "\u064A\u062A\u0643\u0648\u0651\u0646 \u0627\u0644\u0635\u0642\u064A\u0639 \u0639\u0644\u0649 \u0632\u062C\u0627\u062C \u0627\u0644\u0634\u0631\u064A\u0637 \u0627\u0644\u062C\u0627\u0646\u0628\u064A \u0623\u064A\u0627 \u0643\u0627\u0646\u062A \u0627\u0644\u0633\u0645\u0629\u060C \u0648\u064A\u0645\u0643\u0646\u0643 \u0645\u0633\u062D\u0647 \u0628\u0627\u0644\u0645\u0624\u0634\u0631. \u0648\u064A\u0645\u0643\u0646 \u0644\u0643\u0644 \u0633\u0645\u0629 \u0625\u064A\u0642\u0627\u0641\u0647 \u0645\u0646 \u062A\u062E\u0635\u064A\u0635."
    },
    seasonal: {
      label: "\u0637\u0642\u0633 \u062D\u0633\u0628 \u0627\u0644\u0645\u0648\u0633\u0645",
      desc: "\u0645\u0646 \u062F\u064A\u0633\u0645\u0628\u0631 \u0625\u0644\u0649 \u0641\u0628\u0631\u0627\u064A\u0631\u060C \u062A\u062A\u0633\u0627\u0642\u0637 \u0627\u0644\u062B\u0644\u0648\u062C \u0641\u064A \u0628\u0639\u0636 \u0627\u0644\u0623\u064A\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u0627\u0644\u062A\u064A \u062A\u0646\u0627\u0633\u0628\u0647\u0627."
    },
    strength: {
      title: "\u0642\u0648\u0629 \u0627\u0644\u0645\u0634\u0647\u062F",
      desc: "\u0627\u0644\u0645\u062A\u0648\u0627\u0632\u0646\u0629 \u062A\u062D\u0627\u0641\u0638 \u0639\u0644\u0649 \u062A\u0628\u0627\u064A\u0646 \u0627\u0644\u0646\u0635 \u0627\u0644\u0630\u064A \u062A\u0636\u0645\u0646\u0647 \u0643\u0644 \u0633\u0645\u0629. \u0627\u0644\u0632\u0627\u0647\u064A\u0629 \u062A\u064F\u0638\u0647\u0631 \u0627\u0644\u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0645\u0634\u0647\u062F\u060C \u0644\u0630\u0627 \u0642\u062F \u064A\u0635\u0639\u0628 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0646\u0635 \u0641\u0648\u0642 \u0623\u0643\u062B\u0631 \u0627\u0644\u0645\u0648\u0627\u0636\u0639 \u0633\u0637\u0648\u0639\u064B\u0627 (\u0642\u0645\u0631 \u0623\u0648 \u0634\u0645\u0633). \u0627\u0644\u0647\u0627\u062F\u0626\u0629 \u062A\u0646\u0627\u0633\u0628 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0637\u0648\u064A\u0644\u0629.",
      calm: "\u0647\u0627\u062F\u0626\u0629",
      balanced: "\u0645\u062A\u0648\u0627\u0632\u0646\u0629",
      vivid: "\u0632\u0627\u0647\u064A\u0629"
    },
    glass: {
      label: "\u0632\u062C\u0627\u062C \u0645\u0635\u0646\u0641\u0631 \u062E\u0644\u0641 \u0627\u0644\u0634\u0631\u064A\u0637 \u0627\u0644\u062C\u0627\u0646\u0628\u064A",
      desc: "\u064A\u0636\u0628\u0651\u0628 \u0627\u0644\u0645\u0634\u0647\u062F \u062E\u0644\u0641 \u0627\u0644\u0634\u0631\u064A\u0637 \u0627\u0644\u062C\u0627\u0646\u0628\u064A \u062D\u062A\u0649 \u064A\u0628\u0642\u0649 \u0646\u0635\u0647 \u0633\u0647\u0644 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0641\u064A \u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u0641\u0627\u062A\u062D\u0629. \u064A\u062A\u0628\u0639 \u0642\u0648\u0629 \u0627\u0644\u0645\u0634\u0647\u062F: \u0623\u0633\u0645\u0643 \u0645\u0639 \u0627\u0644\u0647\u0627\u062F\u0626\u0629\u060C \u0648\u0623\u0648\u0636\u062D \u0645\u0639 \u0627\u0644\u0632\u0627\u0647\u064A\u0629."
    },
    glassTint: {
      label: "\u0644\u0648\u0646 \u0627\u0644\u0632\u062C\u0627\u062C",
      desc: "\u0645\u0642\u062F\u0627\u0631 \u0644\u0648\u0646 \u0627\u0644\u0633\u0645\u0629 \u0627\u0644\u0630\u064A \u064A\u062D\u0645\u0644\u0647 \u0627\u0644\u0632\u062C\u0627\u062C. \u0627\u0644\u0623\u0642\u0644 \u064A\u064F\u0638\u0647\u0631 \u0627\u0644\u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0645\u0634\u0647\u062F."
    },
    glassBlur: {
      label: "\u0636\u0628\u0627\u0628\u064A\u0629 \u0627\u0644\u0632\u062C\u0627\u062C",
      desc: "\u0645\u062F\u0649 \u0646\u0639\u0648\u0645\u0629 \u0627\u0644\u0636\u0628\u0627\u0628\u064A\u0629 \u0627\u0644\u062A\u064A \u064A\u0636\u0641\u064A\u0647\u0627 \u0627\u0644\u0632\u062C\u0627\u062C \u0639\u0644\u0649 \u0627\u0644\u0645\u0634\u0647\u062F \u062E\u0644\u0641\u0647."
    },
    glassShine: {
      label: "\u0644\u0645\u0639\u0627\u0646 \u0627\u0644\u0632\u062C\u0627\u062C",
      desc: "\u0627\u0644\u0636\u0648\u0621 \u0639\u0644\u0649 \u0627\u0644\u0632\u062C\u0627\u062C: \u062D\u0627\u0641\u062A\u0647 \u0648\u0644\u0645\u0639\u062A\u0647 \u0648\u0627\u0644\u062A\u0648\u0647\u062C \u0627\u0644\u0630\u064A \u064A\u062A\u0628\u0639 \u0627\u0644\u0645\u0624\u0634\u0631."
    },
    reduced: {
      label: "\u0627\u062A\u0628\u0627\u0639 \u062A\u0642\u0644\u064A\u0644 \u0627\u0644\u062D\u0631\u0643\u0629 \u0641\u064A \u0627\u0644\u0646\u0638\u0627\u0645",
      on: "\u064A\u0637\u0644\u0628 \u0646\u0638\u0627\u0645\u0643 \u062A\u0642\u0644\u064A\u0644 \u0627\u0644\u062D\u0631\u0643\u0629\u060C \u0644\u0630\u0627 \u062A\u0628\u0642\u0649 \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u062B\u0627\u0628\u062A\u0629.",
      off: "\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u0643\u0644\u0645\u0627 \u0637\u0644\u0628 \u0646\u0638\u0627\u0645\u0643 \u062A\u0642\u0644\u064A\u0644 \u0627\u0644\u062D\u0631\u0643\u0629."
    },
    pause: {
      label: "\u0627\u0644\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0645\u0624\u0642\u062A \u0639\u0646\u062F\u0645\u0627 \u064A\u0643\u0648\u0646 Hermes \u0641\u064A \u0627\u0644\u062E\u0644\u0641\u064A\u0629",
      desc: "\u062A\u0646\u0627\u0645 \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u062F\u0627\u0626\u0645\u064B\u0627 \u0623\u062B\u0646\u0627\u0621 \u0625\u062E\u0641\u0627\u0621 Hermes \u0623\u0648 \u062A\u0635\u063A\u064A\u0631\u0647. \u0648\u0647\u0630\u0627 \u0627\u0644\u062E\u064A\u0627\u0631 \u064A\u0648\u0642\u0641\u0647\u0627 \u0645\u0624\u0642\u062A\u064B\u0627 \u0623\u064A\u0636\u064B\u0627 \u0639\u0646\u062F\u0645\u0627 \u064A\u0643\u0648\u0646 \u062A\u0637\u0628\u064A\u0642 \u0622\u062E\u0631 \u0641\u064A \u0627\u0644\u0648\u0627\u062C\u0647\u0629."
    },
    pointer: {
      title: "\u062A\u0641\u0627\u0639\u0644 \u0627\u0644\u0645\u0624\u0634\u0631",
      desc: "\u0643\u064A\u0641 \u064A\u062A\u0641\u0627\u0639\u0644 \u0627\u0644\u0645\u0634\u0647\u062F \u0623\u062B\u0646\u0627\u0621 \u062A\u062D\u0631\u064A\u0643 \u0627\u0644\u0645\u0624\u0634\u0631\u060C \u062B\u0645 \u064A\u0647\u062F\u0623 \u0639\u0646\u062F\u0645\u0627 \u062A\u062A\u0648\u0642\u0641 \u0644\u0644\u0642\u0631\u0627\u0621\u0629. \u062A\u0644\u0642\u0627\u0626\u064A \u064A\u062E\u062A\u0627\u0631 \u0646\u0645\u0637\u064B\u0627 \u0644\u0643\u0644 \u0645\u0634\u0647\u062F: {modes}. \u0645\u062A\u0648\u0642\u0641 \u064A\u064F\u0628\u0642\u064A \u0627\u0644\u0645\u0634\u0647\u062F \u0633\u0627\u0643\u0646\u064B\u0627.",
      mode: "{name} ({note})",
      auto: "\u062A\u0644\u0642\u0627\u0626\u064A",
      off: "\u0645\u062A\u0648\u0642\u0641",
      lens: "\u0639\u062F\u0633\u0629",
      ripples: "\u062A\u0645\u0648\u062C\u0627\u062A",
      well: "\u0628\u0626\u0631 \u062C\u0627\u0630\u0628\u064A\u0629",
      repel: "\u062A\u0646\u0627\u0641\u0631",
      wind: "\u0631\u064A\u062D",
      lensNote: "\u064A\u0646\u062D\u0646\u064A \u0627\u0644\u0645\u0634\u0647\u062F \u062D\u0648\u0644 \u0627\u0644\u0645\u0624\u0634\u0631 \u0643\u0627\u0644\u0632\u062C\u0627\u062C",
      ripplesNote: "\u0623\u062B\u0631 \u064A\u062A\u0628\u0639 \u0627\u0644\u0645\u0624\u0634\u0631 \u0648\u0627\u0644\u0646\u0642\u0631\u0627\u062A \u062A\u0631\u0633\u0644 \u062D\u0644\u0642\u0627\u062A",
      wellNote: "\u064A\u0646\u062C\u0630\u0628 \u0627\u0644\u0645\u0634\u0647\u062F \u0648\u064A\u062F\u0648\u0631 \u0646\u062D\u0648 \u0627\u0644\u0645\u0624\u0634\u0631",
      repelNote: "\u064A\u062F\u0641\u0639 \u0627\u0644\u0645\u0624\u0634\u0631 \u0627\u0644\u0645\u0634\u0647\u062F \u062C\u0627\u0646\u0628\u064B\u0627 \u0648\u0627\u0644\u0646\u0642\u0631\u0627\u062A \u062A\u0631\u0633\u0644 \u0645\u0648\u062C\u0629 \u0635\u062F\u0645\u0629",
      windNote: "\u062A\u062D\u0631\u064A\u0643 \u0627\u0644\u0645\u0624\u0634\u0631 \u064A\u062F\u0641\u0639 \u0627\u0644\u0645\u0634\u0647\u062F \u0643\u0627\u0644\u0631\u064A\u062D"
    },
    quality: {
      title: "\u0627\u0644\u062C\u0648\u062F\u0629",
      desc: "\u0645\u0639\u062F\u0644 \u0627\u0644\u0625\u0637\u0627\u0631\u0627\u062A \u0648\u062F\u0642\u0629 \u0627\u0644\u0639\u0631\u0636 \u0644\u0644\u0645\u0634\u0627\u0647\u062F \u0627\u0644\u0646\u0627\u0639\u0645\u0629. \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u0627\u0644\u0645\u0646\u0642\u0651\u0637\u0629 \u0648\u0627\u0644\u0628\u0643\u0633\u0644\u064A\u0629 \u062D\u0627\u062F\u0629 \u0641\u064A \u0643\u0644 \u0645\u0633\u062A\u0648\u0649.",
      battery: "\u0627\u0644\u0628\u0637\u0627\u0631\u064A\u0629",
      balanced: "\u0645\u062A\u0648\u0627\u0632\u0646\u0629",
      high: "\u0639\u0627\u0644\u064A\u0629"
    },
    toast: {
      label: "\u0627\u0644\u0625\u0639\u0644\u0627\u0645 \u0628\u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0633\u0645\u0629",
      desc: "\u0625\u0634\u0639\u0627\u0631 \u0642\u0635\u064A\u0631 \u0645\u0639 \u0632\u0631 \u062A\u0631\u0627\u062C\u0639 \u0639\u0646\u062F\u0645\u0627 \u064A\u063A\u064A\u0651\u0631 Hermes \u0623\u0648 \u200E/aether \u0633\u0645\u062A\u0643."
    },
    gallery: {
      title: "\u0645\u0639\u0631\u0636 \u0627\u0644\u0633\u0645\u0627\u062A",
      desc: "\u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062C\u0627\u0647\u0632\u0629\u060C \u0648\u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062A\u064A \u0635\u0646\u0639\u0647\u0627 Hermes \u0644\u0643\u060C \u0648\u0633\u0645\u0627\u062A \u0627\u0644\u0645\u0628\u062F\u0639\u064A\u0646 \u0627\u0644\u0622\u062E\u0631\u064A\u0646 \u0627\u0644\u062A\u064A \u062B\u0628\u0651\u062A\u0651\u0647\u0627\u060C \u0648\u0645\u0631\u0628\u0639 \u0644\u0648\u0635\u0641 \u0633\u0645\u0629 \u062C\u062F\u064A\u062F\u0629.",
      open: "\u0641\u062A\u062D \u0627\u0644\u0645\u0639\u0631\u0636"
    },
    section: {
      look: "\u0627\u0644\u0645\u0638\u0647\u0631",
      speed: "\u0627\u0644\u0623\u062F\u0627\u0621",
      more: "\u0627\u0644\u0645\u0632\u064A\u062F"
    }
  },
  schedule: {
    toggle: "\u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0633\u0645\u0629 \u062D\u0633\u0628 \u0648\u0642\u062A \u0627\u0644\u064A\u0648\u0645",
    toggleDesc: "\u062A\u062A\u0628\u062F\u0644 \u0627\u0644\u0633\u0645\u0627\u062A \u0645\u0646 \u062A\u0644\u0642\u0627\u0621 \u0646\u0641\u0633\u0647\u0627 \u062E\u0644\u0627\u0644 \u0627\u0644\u064A\u0648\u0645\u060C \u062D\u0633\u0628 \u0645\u0646\u0637\u0642\u062A\u0643 \u0627\u0644\u0632\u0645\u0646\u064A\u0629. \u064A\u0643\u062A\u0645\u0644 \u0627\u0644\u0631\u062F \u0627\u0644\u062C\u0627\u0631\u064A \u0623\u0648\u0644\u064B\u0627\u060C \u062B\u0645 \u064A\u0630\u0648\u0628 \u0627\u0644\u0645\u0634\u0647\u062F \u0641\u064A \u0627\u0644\u0645\u0634\u0647\u062F \u0627\u0644\u062A\u0627\u0644\u064A. \u0627\u062E\u062A\u064A\u0627\u0631\u0643 \u0644\u0633\u0645\u0629 \u0628\u0646\u0641\u0633\u0643 \u064A\u0648\u0642\u0641 \u0627\u0644\u062C\u062F\u0648\u0644 \u0645\u0624\u0642\u062A\u064B\u0627 \u062D\u062A\u0649 \u0627\u0644\u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u062A\u0627\u0644\u064A.",
    two: "\u0627\u0644\u0646\u0647\u0627\u0631 \u0648\u0627\u0644\u0644\u064A\u0644",
    three: "\u0627\u0644\u0635\u0628\u0627\u062D\u060C \u0627\u0644\u0645\u0633\u0627\u0621\u060C \u0627\u0644\u0644\u064A\u0644",
    parts: "\u0623\u0648\u0642\u0627\u062A \u0627\u0644\u064A\u0648\u0645",
    partsDesc: "\u0648\u0642\u062A\u0627\u0646 \u0645\u0646 \u0627\u0644\u064A\u0648\u0645\u060C \u0623\u0648 \u062B\u0644\u0627\u062B\u0629.",
    keep: "\u0627\u0644\u0625\u0628\u0642\u0627\u0621 \u0639\u0644\u0649 \u0627\u0644\u0633\u0645\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629",
    computer: "\u0647\u0630\u0627 \u0627\u0644\u0643\u0645\u0628\u064A\u0648\u062A\u0631",
    computerZone: "\u0647\u0630\u0627 \u0627\u0644\u0643\u0645\u0628\u064A\u0648\u062A\u0631 ({zone})",
    paused: "\u0645\u062A\u0648\u0642\u0641 \u0645\u0624\u0642\u062A\u064B\u0627 \u0644\u0623\u0646\u0643 \u0627\u062E\u062A\u0631\u062A {name}. \u064A\u0633\u062A\u0623\u0646\u0641 \u0639\u0646\u062F {time}.",
    until: "{part}: {name} \u062D\u062A\u0649 {time}.",
    keeps: "{part}: \u062A\u0628\u0642\u0649 \u0627\u0644\u0633\u0645\u0629 \u0627\u0644\u0645\u0641\u0639\u0651\u0644\u0629 \u062D\u062A\u0649 {time}.",
    resumeNow: "\u0627\u0633\u062A\u0626\u0646\u0627\u0641 \u0627\u0644\u0622\u0646",
    startsAt: "\u064A\u0628\u062F\u0623 {part} \u0639\u0646\u062F",
    hours: "\u0627\u0644\u0633\u0627\u0639\u0627\u062A",
    minutes: "\u0627\u0644\u062F\u0642\u0627\u0626\u0642",
    themeOf: "\u0633\u0645\u0629 {part}",
    slot: "{part}: {name}",
    zone: "\u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0632\u0645\u0646\u064A\u0629",
    zoneDesc: "\u064A\u062A\u0628\u0639 \u0633\u0627\u0639\u0629 \u0647\u0630\u0627 \u0627\u0644\u0643\u0645\u0628\u064A\u0648\u062A\u0631 \u0645\u0627 \u0644\u0645 \u062A\u062E\u062A\u0631 \u0645\u0646\u0637\u0642\u0629 \u0632\u0645\u0646\u064A\u0629."
  },
  gallery: {
    sub: "\u0633\u0645\u0627\u062A \u062D\u064A\u0629 \u0644\u0640 Hermes. \u0627\u062E\u062A\u0631 \u0648\u0627\u062D\u062F\u0629\u060C \u0623\u0648 \u0635\u0641 \u0627\u0644\u0645\u0638\u0647\u0631 \u0627\u0644\u0630\u064A \u062A\u0631\u064A\u062F\u0647 \u0641\u064A\u0631\u0633\u0645 Hermes \u0644\u0648\u062D\u0629 \u0623\u0644\u0648\u0627\u0646 \u0648\u0645\u0634\u0647\u062F\u064B\u0627 \u0645\u062A\u062D\u0631\u0643\u064B\u0627 \u062E\u0644\u0641 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643.",
    canPaint: "\u064A\u0633\u062A\u0637\u064A\u0639 Hermes \u0631\u0633\u0645 \u0627\u0644\u0633\u0645\u0627\u062A",
    presetsOnly: "\u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062C\u0627\u0647\u0632\u0629 \u0641\u0642\u0637 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A",
    connecting: "\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u062A\u0635\u0627\u0644",
    settingsAria: "\u0625\u0639\u062F\u0627\u062F\u0627\u062A Aether",
    describe: "\u0635\u0641 \u0633\u0645\u0629",
    placeholder: "\u0635\u0641 \u0633\u0645\u0629 \u0648\u0633\u064A\u0631\u0633\u0645\u0647\u0627 Hermes. \u0645\u0632\u0627\u062C\u060C \u0645\u0643\u0627\u0646\u060C \u0644\u0648\u062D\u0629 \u0623\u0644\u0648\u0627\u0646\u060C \u0645\u0644\u0645\u0633...",
    make: "\u0627\u0635\u0646\u0639\u0647\u0627",
    noAgent: "\u062C\u0632\u0621 \u0627\u0644\u0648\u0643\u064A\u0644 \u063A\u064A\u0631 \u0645\u0641\u0639\u0651\u0644 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A\u060C \u0644\u0630\u0627 \u0644\u0627 \u064A\u0633\u062A\u0637\u064A\u0639 Hermes \u0631\u0633\u0645 \u0633\u0645\u0627\u062A \u062C\u062F\u064A\u062F\u0629 \u0628\u0639\u062F. \u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062C\u0627\u0647\u0632\u0629 \u062A\u0639\u0645\u0644 \u0641\u064A \u0643\u0644 \u0627\u0644\u0623\u062D\u0648\u0627\u0644.",
    ideas: {
      sunset: "\u063A\u0631\u0648\u0628 \u0628\u0637\u064A\u0621 \u0645\u0646\u0642\u0651\u0637 \u0641\u0648\u0642 \u0627\u0644\u0628\u062D\u0631",
      terminal: "\u0627\u0644\u0637\u0631\u0641\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u064A\u060C \u0644\u0643\u0646 \u0628\u0644\u0648\u0646 \u0627\u0644\u0643\u0647\u0631\u0645\u0627\u0646 \u0645\u0639 \u0627\u0644\u0645\u0637\u0631",
      space: "\u0641\u0636\u0627\u0621 \u0639\u0645\u064A\u0642\u060C \u0646\u062C\u0648\u0645 \u0647\u0627\u062F\u0626\u0629\u060C \u0623\u0632\u0631\u0642 \u0627\u0644\u0633\u064A\u0627\u0646\u0648\u062A\u0627\u064A\u0628",
      gold: "\u0648\u0631\u0642 \u0630\u0647\u0628 \u0639\u0644\u0649 \u0631\u062E\u0627\u0645 \u0623\u0633\u0648\u062F",
      tokyo: "\u0637\u0648\u0643\u064A\u0648 \u0627\u0644\u0645\u0645\u0637\u0631\u0629 \u0644\u064A\u0644\u064B\u0627\u060C \u0627\u0646\u0639\u0643\u0627\u0633\u0627\u062A \u0627\u0644\u0646\u064A\u0648\u0646",
      forest: "\u063A\u0627\u0628\u0629 \u0647\u0627\u062F\u0626\u0629 \u0639\u0646\u062F \u0627\u0644\u0641\u062C\u0631\u060C \u0646\u0642\u0627\u0637 \u0637\u0628\u0627\u0639\u0629 \u0646\u0627\u0639\u0645\u0629"
    },
    yours: "\u0633\u0645\u0627\u062A\u0643",
    yoursEmpty: "\u0644\u0627 \u0634\u064A\u0621 \u0628\u0639\u062F. \u0635\u0641 \u0633\u0645\u0629 \u0641\u064A \u0627\u0644\u0623\u0639\u0644\u0649\u060C \u0623\u0648 \u0623\u062E\u0628\u0631 Hermes \u0628\u0645\u0627 \u062A\u0631\u064A\u062F \u0641\u064A \u0623\u064A \u0645\u062D\u0627\u062F\u062B\u0629\u060C \u0623\u0648 \u063A\u064A\u0651\u0631 \u0623\u0644\u0648\u0627\u0646 \u0633\u0645\u0629 \u062C\u0627\u0647\u0632\u0629.",
    community: "\u0645\u0646 \u0645\u0628\u062F\u0639\u064A\u0646 \u0622\u062E\u0631\u064A\u0646",
    communityNote: "\u0633\u0645\u0627\u062A \u0645\u0646 \u0625\u0636\u0627\u0641\u0627\u062A \u0623\u062E\u0631\u0649 \u062B\u0628\u0651\u062A\u0651\u0647\u0627. \u0627\u0646\u0642\u0631 \u0639\u0644\u0649 \u0625\u062D\u062F\u0627\u0647\u0627 \u0644\u0644\u062A\u0628\u062F\u064A\u0644 \u0625\u0644\u064A\u0647\u0627\u060C \u0623\u0648 \u0623\u0639\u062F \u062A\u0644\u0648\u064A\u0646 \u0644\u0648\u0646\u0647\u0627 \u0627\u0644\u0645\u0645\u064A\u0632. \u062A\u0628\u0642\u0649 \u0639\u0645\u0644 \u0645\u0628\u062F\u0639\u064A\u0647\u0627: \u0627\u0644\u0645\u0634\u0627\u0647\u062F \u0648\u0627\u0644\u0623\u0646\u0645\u0627\u0637 \u0645\u0644\u0643 \u0644\u0647\u0645.",
    winter: "\u0627\u0644\u0634\u062A\u0627\u0621",
    presets: "\u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062C\u0627\u0647\u0632\u0629",
    turnOff: "\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u062E\u0644\u0641\u064A\u0629",
    motionSettings: "\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062D\u0631\u0643\u0629 \u0648\u0627\u0644\u0645\u0624\u0634\u0631",
    motionNote: "\u062A\u062A\u0648\u0642\u0641 \u0627\u0644\u062D\u0631\u0643\u0629 \u0645\u0624\u0642\u062A\u064B\u0627 \u0623\u062B\u0646\u0627\u0621 \u0625\u062E\u0641\u0627\u0621 Hermes \u0648\u062A\u062A\u0628\u0639 \u0625\u0639\u062F\u0627\u062F \u062A\u0642\u0644\u064A\u0644 \u0627\u0644\u062D\u0631\u0643\u0629 \u0641\u064A \u0646\u0638\u0627\u0645\u0643.",
    applyTitle: "\u062A\u0637\u0628\u064A\u0642 {name}",
    customiseAria: "\u062A\u062E\u0635\u064A\u0635 {name}",
    customiseTitle: "\u062A\u062E\u0635\u064A\u0635 \u0627\u0644\u0623\u0644\u0648\u0627\u0646 \u0648\u0627\u0644\u0644\u0645\u0633\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629",
    deleteAria: "\u062D\u0630\u0641 {name}",
    switchTo: "\u0627\u0644\u062A\u0628\u062F\u064A\u0644 \u0625\u0644\u0649 {name}",
    yourAccent: "\u0644\u0648\u0646\u0643 \u0627\u0644\u0645\u0645\u064A\u0632",
    by: "\u0628\u0648\u0627\u0633\u0637\u0629 {name}",
    byRecoloured: "\u0628\u0648\u0627\u0633\u0637\u0629 {name}\u060C \u0628\u0644\u0648\u0646 \u062C\u062F\u064A\u062F",
    byRecolouredYou: "\u0628\u0648\u0627\u0633\u0637\u0629 {name}\u060C \u0623\u0639\u062F\u062A \u062A\u0644\u0648\u064A\u0646\u0647\u0627",
    recolourAria: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0644\u0648\u064A\u0646 {name}",
    recolourTitle: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0644\u0648\u064A\u0646 \u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0645\u0645\u064A\u0632",
    pageAria: "\u0641\u062A\u062D \u0635\u0641\u062D\u0629 {by} \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0640 {plugin}",
    pageTitle: "\u0635\u0641\u062D\u0629 {by}",
    deleteRecolour: "\u062D\u0630\u0641 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u062A\u0644\u0648\u064A\u0646 \u0647\u0630\u0647"
  },
  editor: {
    title: "\u062A\u062E\u0635\u064A\u0635: {name}",
    desc: "\u063A\u064A\u0651\u0631 \u0623\u064A \u0644\u0648\u0646 \u0623\u0648 \u0627\u0644\u0644\u0645\u0633\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629. \u064A\u062D\u0627\u0641\u0638 Aether \u0639\u0644\u0649 \u0642\u0627\u0628\u0644\u064A\u0629 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0646\u0635 \u0641\u0648\u0642 \u0627\u0644\u0645\u0634\u0647\u062F \u0627\u0644\u0645\u062A\u062D\u0631\u0643 \u0648\u064A\u062E\u0628\u0631\u0643 \u0628\u0645\u0627 \u0627\u0636\u0637\u0631 \u0625\u0644\u0649 \u062A\u0639\u062F\u064A\u0644\u0647.",
    needsAgent: "\u064A\u062A\u0637\u0644\u0628 \u0627\u0644\u062D\u0641\u0638 \u062A\u0641\u0639\u064A\u0644 \u062C\u0632\u0621 \u0627\u0644\u0648\u0643\u064A\u0644 \u0645\u0646 Aether \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A (Hermes Market \u0623\u0648 \u0627\u0644\u0642\u062F\u0631\u0627\u062A\u060C \u062B\u0645 \u0627\u0644\u0625\u0636\u0627\u0641\u0627\u062A\u060C Aether). \u064A\u0645\u0643\u0646\u0643 \u062A\u062C\u0631\u0628\u0629 \u0627\u0644\u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u0622\u0646\u060C \u0648\u0641\u0639\u0651\u0644\u0647 \u0644\u0644\u062D\u0641\u0638.",
    checkFailed: "\u062A\u0639\u0630\u0651\u0631 \u0641\u062D\u0635 \u0647\u0630\u0647 \u0627\u0644\u0623\u0644\u0648\u0627\u0646.",
    saveFailed: "\u062A\u0639\u0630\u0651\u0631 \u062D\u0641\u0638 \u0627\u0644\u0633\u0645\u0629.",
    readable: "\u0645\u0642\u0631\u0648\u0621 \u0643\u0645\u0627 \u0647\u0648: \u0644\u0645 \u064A\u0644\u0632\u0645 \u062A\u0639\u062F\u064A\u0644 \u0623\u064A \u0634\u064A\u0621.",
    extras: "\u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u0638\u0647\u0631",
    extraSnow: "\u0627\u0644\u062B\u0644\u062C \u0648\u0627\u0644\u0635\u0642\u064A\u0639",
    extraChatSnow: "\u062B\u0644\u062C \u0639\u0644\u0649 \u0645\u0631\u0628\u0639 \u0627\u0644\u0643\u062A\u0627\u0628\u0629",
    extraFrost: "\u0635\u0642\u064A\u0639 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u064A\u0637 \u0627\u0644\u062C\u0627\u0646\u0628\u064A",
    extraWeather: "\u0627\u0644\u0637\u0642\u0633",
    extraReactions: "\u0627\u0644\u062A\u0641\u0627\u0639\u0644\u0627\u062A",
    extraReactionsNote: "\u064A\u062A\u0641\u0627\u0639\u0644 \u0639\u0646\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0648\u0627\u0633\u062A\u062F\u0639\u0627\u0621 \u0627\u0644\u0623\u062F\u0648\u0627\u062A \u0648\u0627\u0644\u0631\u062F\u0648\u062F",
    extrasNote: "\u064A\u064F\u0637\u0628\u064E\u0651\u0642 \u0641\u0648\u0631\u064B\u0627",
    checking: "\u062C\u0627\u0631\u064D \u0641\u062D\u0635 \u0642\u0627\u0628\u0644\u064A\u0629 \u0627\u0644\u0642\u0631\u0627\u0621\u0629...",
    name: "\u0627\u0644\u0627\u0633\u0645",
    rollTitle: "\u0623\u0644\u0648\u0627\u0646 \u062C\u062F\u064A\u062F\u0629 \u0644\u0640 {name} \u0645\u0646 \u062A\u0646\u0627\u0633\u0642 \u0644\u0648\u0646\u064A \u0648\u0627\u062D\u062F\u060C \u0645\u0639 \u0627\u0644\u062D\u0641\u0627\u0638 \u0639\u0644\u0649 \u0641\u0627\u062A\u062D\u0647\u0627 \u0648\u062F\u0627\u0643\u0646\u0647\u0627",
    roll: "\u0623\u0644\u0648\u0627\u0646 \u0639\u0634\u0648\u0627\u0626\u064A\u0629",
    harmonyNote: "\u0623\u0644\u0648\u0627\u0646 {harmony} \u062D\u0648\u0644 {hue}.",
    theme: "\u0627\u0644\u0633\u0645\u0629",
    background: "\u0627\u0644\u062E\u0644\u0641\u064A\u0629",
    accent: "\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0645\u0645\u064A\u0632",
    text: "\u0627\u0644\u0646\u0635",
    textAuto: "\u0627\u0644\u0646\u0635 (\u062A\u0644\u0642\u0627\u0626\u064A)",
    scene: "\u0627\u0644\u0645\u0634\u0647\u062F\u060C \u0645\u0646 \u0627\u0644\u0647\u0627\u062F\u0626 \u0625\u0644\u0649 \u0627\u0644\u0633\u0627\u0637\u0639",
    sceneColour: "\u0644\u0648\u0646 \u0627\u0644\u0645\u0634\u0647\u062F {n}",
    addScene: "\u0625\u0636\u0627\u0641\u0629 \u0644\u0648\u0646 \u0644\u0644\u0645\u0634\u0647\u062F",
    pick: "{label}: \u0627\u062E\u062A\u064A\u0627\u0631 \u0644\u0648\u0646",
    hue: "{label}: \u062F\u0631\u062C\u0629 \u0627\u0644\u0644\u0648\u0646",
    hex: "{label}: \u0627\u0644\u0642\u064A\u0645\u0629 \u0627\u0644\u0633\u062A \u0639\u0634\u0631\u064A\u0629",
    remove: "\u0625\u0632\u0627\u0644\u0629 {label}",
    reset: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646",
    saving: "\u062C\u0627\u0631\u064D \u0627\u0644\u062D\u0641\u0638...",
    update: "\u062A\u062D\u062F\u064A\u062B \u0648\u062A\u0637\u0628\u064A\u0642",
    save: "\u062D\u0641\u0638 \u0648\u062A\u0637\u0628\u064A\u0642",
    custom: "{name} (\u0645\u062E\u0635\u0635\u0629)",
    withFinish: "{name}\u060C {finish}",
    finish: "\u0627\u0644\u0644\u0645\u0633\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629",
    size: "\u0627\u0644\u062D\u062C\u0645",
    finishSize: "\u062D\u062C\u0645 \u0627\u0644\u0644\u0645\u0633\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629",
    pattern: "\u0627\u0644\u0646\u0645\u0637",
    ditherPattern: "\u0646\u0645\u0637 \u0627\u0644\u062A\u0646\u0642\u064A\u0637",
    finishes: {
      none: "\u0646\u0627\u0639\u0645\u0629",
      dither: "\u062A\u0646\u0642\u064A\u0637",
      halftone: "\u0646\u0642\u0627\u0637 \u0637\u0628\u0627\u0639\u0629",
      ascii: "ASCII",
      braille: "\u0628\u0631\u0627\u064A\u0644",
      grain: "\u062D\u0628\u064A\u0628\u0627\u062A",
      scanlines: "\u062E\u0637\u0648\u0637 \u0645\u0633\u062D",
      crt: "CRT",
      glitch: "\u062A\u0634\u0648\u064A\u0634",
      pixel: "\u0628\u0643\u0633\u0644"
    },
    finishWords: {
      none: "\u0646\u0627\u0639\u0645\u0629",
      dither: "\u062A\u0646\u0642\u064A\u0637",
      halftone: "\u0646\u0642\u0627\u0637 \u0637\u0628\u0627\u0639\u0629",
      ascii: "ASCII",
      braille: "\u0628\u0631\u0627\u064A\u0644",
      grain: "\u062D\u0628\u064A\u0628\u0627\u062A",
      scanlines: "\u062E\u0637\u0648\u0637 \u0645\u0633\u062D",
      crt: "CRT",
      glitch: "\u062A\u0634\u0648\u064A\u0634",
      pixel: "\u0628\u0643\u0633\u0644"
    },
    finishNotes: {
      none: "\u0644\u0648\u0646 \u0646\u0627\u0639\u0645.",
      dither: "\u062A\u0646\u0642\u064A\u0637 \u0645\u0631\u062A\u0651\u0628 (Bayer) \u0628\u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u0645\u0634\u0647\u062F\u060C \u0628\u0643\u0633\u0644\u0627\u062A \u062D\u0627\u062F\u0629.",
      halftone: "\u0646\u0642\u0627\u0637 \u0645\u0637\u0628\u0648\u0639\u0629 \u064A\u062A\u062D\u062F\u062F \u062D\u062C\u0645\u0647\u0627 \u0628\u0627\u0644\u0633\u0637\u0648\u0639.",
      ascii: "\u0627\u0644\u0645\u0634\u0647\u062F \u0645\u0631\u0633\u0648\u0645 \u0628\u062D\u0631\u0648\u0641 \u0646\u0635\u064A\u0629.",
      grain: "\u0644\u0648\u0646 \u0646\u0627\u0639\u0645 \u0645\u0639 \u062D\u0628\u064A\u0628\u0627\u062A \u0627\u0644\u0641\u064A\u0644\u0645.",
      braille: "\u0627\u0644\u0645\u0634\u0647\u062F \u0645\u0631\u0633\u0648\u0645 \u0628\u0646\u0642\u0627\u0637 \u0628\u0631\u0627\u064A\u0644\u060C \u0645\u0646\u0642\u0651\u0637.",
      scanlines: "\u0644\u0648\u0646 \u0646\u0627\u0639\u0645 \u0645\u0639 \u062E\u0637\u0648\u0637 \u0645\u0633\u062D.",
      crt: "\u0634\u0627\u0634\u0629 \u0642\u062F\u064A\u0645\u0629: \u062E\u0637\u0648\u0637 \u0645\u0633\u062D\u060C \u0642\u0646\u0627\u0639 \u0641\u0633\u0641\u0648\u0631\u064A\u060C \u062D\u0648\u0627\u0641 \u0645\u0644\u0648\u0646\u0629\u060C \u0632\u062C\u0627\u062C \u0645\u0646\u062D\u0646\u064D.",
      glitch: "\u0635\u0648\u0631\u0629 \u0646\u0638\u064A\u0641\u0629 \u0645\u0639 \u0627\u0646\u0642\u0637\u0627\u0639\u0627\u062A \u0642\u0635\u064A\u0631\u0629 \u0641\u064A \u0627\u0644\u0625\u0634\u0627\u0631\u0629 \u0643\u0644 \u0628\u0636\u0639 \u062B\u0648\u0627\u0646\u064D.",
      pixel: "\u0628\u0643\u0633\u0644\u0627\u062A \u0641\u0633\u064A\u0641\u0633\u0627\u0621 \u0643\u0628\u064A\u0631\u0629 \u0628\u0644\u0627 \u062A\u0646\u0642\u064A\u0637."
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "\u0636\u0648\u0636\u0627\u0621 \u0632\u0631\u0642\u0627\u0621"
    },
    harmonies: {
      analogous: "\u0645\u062A\u062C\u0627\u0648\u0631\u0629",
      complementary: "\u0645\u062A\u0643\u0627\u0645\u0644\u0629",
      split: "\u0645\u062A\u0643\u0627\u0645\u0644\u0629 \u0645\u0646\u0642\u0633\u0645\u0629",
      triadic: "\u062B\u0644\u0627\u062B\u064A\u0629",
      monochrome: "\u0623\u062D\u0627\u062F\u064A\u0629"
    },
    hues: {
      pink: "\u0627\u0644\u0648\u0631\u062F\u064A",
      red: "\u0627\u0644\u0623\u062D\u0645\u0631",
      orange: "\u0627\u0644\u0628\u0631\u062A\u0642\u0627\u0644\u064A",
      gold: "\u0627\u0644\u0630\u0647\u0628\u064A",
      yellow: "\u0627\u0644\u0623\u0635\u0641\u0631",
      green: "\u0627\u0644\u0623\u062E\u0636\u0631",
      teal: "\u0627\u0644\u0623\u0632\u0631\u0642 \u0627\u0644\u0645\u062E\u0636\u0631",
      cyan: "\u0627\u0644\u0633\u0645\u0627\u0648\u064A",
      blue: "\u0627\u0644\u0623\u0632\u0631\u0642",
      violet: "\u0627\u0644\u0628\u0646\u0641\u0633\u062C\u064A",
      magenta: "\u0627\u0644\u0623\u0631\u062C\u0648\u0627\u0646\u064A"
    }
  },
  recolour: {
    title: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0644\u0648\u064A\u0646: {name}",
    experimental: "\u062A\u062C\u0631\u064A\u0628\u064A",
    experimentalTitle: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0644\u0648\u064A\u0646 \u0633\u0645\u0627\u062A \u0627\u0644\u0645\u0628\u062F\u0639\u064A\u0646 \u0627\u0644\u0622\u062E\u0631\u064A\u0646 \u0645\u064A\u0632\u0629 \u062A\u062C\u0631\u064A\u0628\u064A\u0629",
    desc: "\u0627\u062E\u062A\u0631 \u0644\u0648\u0646\u064B\u0627 \u0645\u0645\u064A\u0632\u064B\u0627 \u062C\u062F\u064A\u062F\u064B\u0627 \u0644\u0644\u0623\u0632\u0631\u0627\u0631 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0648\u0627\u0644\u062A\u0645\u064A\u064A\u0632. \u064A\u0628\u0642\u0649 \u0643\u0644 \u0634\u064A\u0621 \u0622\u062E\u0631 \u0643\u0645\u0627 \u0635\u0646\u0639\u0647 \u0645\u0628\u062F\u0639\u0647\u060C \u0648\u062A\u064F\u062D\u0641\u0638 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u062A\u0644\u0648\u064A\u0646 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u0643\u0645\u0628\u064A\u0648\u062A\u0631 \u0641\u0642\u0637. \u0625\u0639\u0627\u062F\u0629 \u062A\u0644\u0648\u064A\u0646 \u0633\u0645\u0627\u062A \u0627\u0644\u0645\u0628\u062F\u0639\u064A\u0646 \u0627\u0644\u0622\u062E\u0631\u064A\u0646 \u0645\u064A\u0632\u0629 \u062A\u062C\u0631\u064A\u0628\u064A\u0629: \u0625\u0630\u0627 \u0628\u062F\u0627 \u0634\u064A\u0621 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u060C \u0627\u062D\u0630\u0641 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u062A\u0644\u0648\u064A\u0646 \u0644\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u0627\u0644\u0623\u0635\u0644.",
    accents: "\u0627\u0644\u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u0645\u0645\u064A\u0632\u0629",
    any: "\u0623\u064A \u0644\u0648\u0646",
    chooseAny: "\u0627\u062E\u062A\u064A\u0627\u0631 \u0623\u064A \u0644\u0648\u0646 \u0645\u0645\u064A\u0632",
    button: "\u0632\u0631",
    link: "\u0631\u0627\u0628\u0637 \u0645\u0645\u064A\u0632",
    own: "\u0647\u0630\u0627 \u0647\u0648 \u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0645\u0645\u064A\u0632 \u0627\u0644\u0623\u0635\u0644\u064A \u0644\u0640 {name}.",
    showing: "\u062A\u0639\u0631\u0636 \u0627\u0644\u0646\u0627\u0641\u0630\u0629 \u062E\u0644\u0641\u0643 {name} \u0628\u0644\u0648\u0646 {colour} \u0643\u0644\u0648\u0646 \u0645\u0645\u064A\u0632.",
    pickToSee: "\u0627\u062E\u062A\u0631 \u0644\u0648\u0646\u064B\u0627 \u0644\u062A\u0631\u0649 {name} \u0628\u0647.",
    save: "\u062D\u0641\u0638 \u0648\u062A\u0628\u062F\u064A\u0644",
    swatches: {
      mono: "\u0623\u062D\u0627\u062F\u064A",
      green: "\u0623\u062E\u0636\u0631 GitHub",
      cyan: "\u0633\u0645\u0627\u0648\u064A \u0633\u0627\u064A\u0628\u0631",
      blue: "\u0623\u0632\u0631\u0642 Nous",
      violet: "\u0641\u0648\u0642 \u0627\u0644\u0628\u0646\u0641\u0633\u062C\u064A",
      pink: "\u0648\u0631\u062F\u064A \u0628\u0627\u0631\u0628\u064A",
      red: "\u0623\u062D\u0645\u0631 \u0643\u0647\u0631\u0628\u0627\u0626\u064A",
      orange: "\u0628\u0631\u062A\u0642\u0627\u0644\u064A \u0627\u0644\u0633\u0644\u0627\u0645\u0629"
    }
  },
  agent: {
    applied: "\u062A\u0645 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0641\u064A \u0646\u0627\u0641\u0630\u0629 Hermes Desktop \u0627\u0644\u062A\u064A \u062A\u0639\u0631\u0636 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629.",
    pending: "\u062A\u0645 \u0627\u0644\u062D\u0641\u0638. \u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u0627\u0641\u0630\u0629 Hermes Desktop \u062A\u0639\u0631\u0636 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629\u060C \u0644\u0630\u0627 \u0633\u064A\u0637\u0628\u0651\u0642\u0647\u0627 Hermes Desktop \u0641\u064A \u0627\u0644\u0645\u0631\u0629 \u0627\u0644\u0642\u0627\u062F\u0645\u0629 \u0627\u0644\u062A\u064A \u064A\u062A\u0635\u0644 \u0641\u064A\u0647\u0627 \u0628\u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A.",
    list: "\u0633\u0645\u0627\u062A Aether (\u0637\u0628\u0651\u0642 \u0628\u0640 /aether <name>\u060C \u0623\u0648 /aether off):",
    offChoice: "\u0627\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u0627\u0644\u0633\u0645\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629",
    pick: "\u0627\u062E\u062A\u0631 \u0633\u0645\u0629 \u062D\u064A\u0629",
    usage: "\u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645: /aether <name> | /aether off | /aether list | /aether schedule. \u0623\u0648 \u0627\u0637\u0644\u0628 \u0645\u0646 Hermes \u0627\u0644\u0645\u0638\u0647\u0631 \u0627\u0644\u0630\u064A \u062A\u0631\u064A\u062F\u0647.",
    scheduleUsage: "\u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645: /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "\u0627\u0641\u062A\u062D \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0641\u064A Hermes Desktop \u0644\u062A\u063A\u064A\u064A\u0631 \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A.",
    scheduleOpen: "\u062A\u0645 \u0641\u062A\u062D \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A Aether.",
    scheduleOn: "\u062A\u0645 \u062A\u0634\u063A\u064A\u0644 \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A.",
    scheduleOff: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A.",
    scheduleResume: "\u062A\u0645 \u0627\u0633\u062A\u0626\u0646\u0627\u0641 \u062C\u062F\u0648\u0644 \u0627\u0644\u0633\u0645\u0627\u062A.",
    offLive: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u062E\u0644\u0641\u064A\u0629 Aether.",
    offPending: "\u0633\u064A\u0648\u0642\u0641 Hermes Desktop \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0639\u0646\u062F \u0627\u062A\u0635\u0627\u0644\u0647.",
    unknown: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0633\u0645\u0629 Aether \u0628\u0627\u0633\u0645 {name}. \u062C\u0631\u0651\u0628 /aether list.",
    themeSet: "Aether: {name}.",
    notes: {
      text: "\u0627\u0644\u0646\u0635",
      mutedText: "\u0627\u0644\u0646\u0635 \u0627\u0644\u062B\u0627\u0646\u0648\u064A",
      accentName: "\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0645\u0645\u064A\u0632",
      lightened: "\u062A\u0645 \u062A\u0641\u062A\u064A\u062D {name} \u0645\u0646 {old} \u0625\u0644\u0649 {new} \u0644\u064A\u0628\u0642\u0649 \u0645\u0642\u0631\u0648\u0621\u064B\u0627 \u0639\u0644\u0649 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 ({ratio}:1).",
      darkened: "\u062A\u0645 \u062A\u063A\u0645\u064A\u0642 {name} \u0645\u0646 {old} \u0625\u0644\u0649 {new} \u0644\u064A\u0628\u0642\u0649 \u0645\u0642\u0631\u0648\u0621\u064B\u0627 \u0639\u0644\u0649 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 ({ratio}:1).",
      accentLightened: "\u062A\u0645 \u062A\u0641\u062A\u064A\u062D {name} \u0645\u0646 {old} \u0625\u0644\u0649 {new} \u0644\u064A\u0628\u0642\u0649 \u0648\u0627\u0636\u062D\u064B\u0627 \u0639\u0644\u0649 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 ({ratio}:1).",
      accentDarkened: "\u062A\u0645 \u062A\u063A\u0645\u064A\u0642 {name} \u0645\u0646 {old} \u0625\u0644\u0649 {new} \u0644\u064A\u0628\u0642\u0649 \u0648\u0627\u0636\u062D\u064B\u0627 \u0639\u0644\u0649 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 ({ratio}:1).",
      backgroundDarker: "\u062A\u0645 \u062A\u063A\u0645\u064A\u0642 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0645\u0646 {old} \u0625\u0644\u0649 {new}: \u0644\u0627 \u064A\u0645\u0643\u0646 \u0623\u0646 \u064A\u0628\u0642\u0649 \u0627\u0644\u0646\u0635 \u0645\u0642\u0631\u0648\u0621\u064B\u0627 \u0639\u0644\u0649 \u062F\u0631\u062C\u0629 \u0645\u062A\u0648\u0633\u0637\u0629. \u062A\u0645 \u0627\u0644\u062D\u0641\u0627\u0638 \u0639\u0644\u0649 \u0635\u0628\u063A\u062A\u0647\u0627.",
      backgroundLighter: "\u062A\u0645 \u062A\u0641\u062A\u064A\u062D \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0645\u0646 {old} \u0625\u0644\u0649 {new}: \u0644\u0627 \u064A\u0645\u0643\u0646 \u0623\u0646 \u064A\u0628\u0642\u0649 \u0627\u0644\u0646\u0635 \u0645\u0642\u0631\u0648\u0621\u064B\u0627 \u0639\u0644\u0649 \u062F\u0631\u062C\u0629 \u0645\u062A\u0648\u0633\u0637\u0629. \u062A\u0645 \u0627\u0644\u062D\u0641\u0627\u0638 \u0639\u0644\u0649 \u0635\u0628\u063A\u062A\u0647\u0627.",
      glass: "\u0623\u0635\u0628\u062D \u0627\u0644\u0632\u062C\u0627\u062C \u0641\u0648\u0642 \u0627\u0644\u0645\u0634\u0647\u062F \u0623\u0633\u0645\u0643 \u0642\u0644\u064A\u0644\u064B\u0627 ({old} \u0625\u0644\u0649 {new}) \u0644\u064A\u0628\u0642\u0649 \u0627\u0644\u0646\u0635 \u0645\u0642\u0631\u0648\u0621\u064B\u0627 \u0641\u0648\u0642 \u0623\u0643\u062B\u0631 \u0623\u062C\u0632\u0627\u0626\u0647 \u0633\u0637\u0648\u0639\u064B\u0627 ({ratio}:1).",
      softened: "\u0627\u0644\u0645\u0634\u0647\u062F \u0633\u0627\u0637\u0639 \u062C\u062F\u064B\u0627 \u0628\u062D\u064A\u062B \u0644\u0627 \u064A\u0628\u0642\u0649 \u0627\u0644\u0646\u0635 \u0641\u0648\u0642\u0647 \u0645\u0642\u0631\u0648\u0621\u064B\u0627\u060C \u0644\u0630\u0627 \u0623\u0635\u0628\u062D \u0627\u0644\u0632\u062C\u0627\u062C \u0641\u064A \u0623\u0642\u0635\u0649 \u0633\u0645\u0627\u0643\u062A\u0647 \u0648\u062E\u064F\u0641\u0641\u062A \u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u0645\u0634\u0647\u062F \u0628\u0646\u0633\u0628\u0629 {percent}% \u0646\u062D\u0648 \u0627\u0644\u062E\u0644\u0641\u064A\u0629.",
      presetName: "\u062A\u0645 \u0627\u0644\u062D\u0641\u0638 \u0628\u0627\u0633\u0645 {name}: {preset} \u0633\u0645\u0629 \u062C\u0627\u0647\u0632\u0629\u060C \u0648\u0627\u0644\u0633\u0645\u0627\u062A \u0627\u0644\u062C\u0627\u0647\u0632\u0629 \u062A\u062D\u062A\u0641\u0638 \u0628\u0623\u0633\u0645\u0627\u0626\u0647\u0627.",
      textPicked: "\u062A\u0645 \u0627\u062E\u062A\u064A\u0627\u0631 \u0644\u0648\u0646 \u0627\u0644\u0646\u0635 \u0644\u0644\u062E\u0644\u0641\u064A\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629.",
      calmest: "\u0623\u0647\u062F\u0623 \u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u0645\u0634\u0647\u062F \u064A\u0637\u0627\u0628\u0642 \u0627\u0644\u0622\u0646 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629."
    }
  },
  presets: {
    "aether-olympus": "\u0645\u0639\u0628\u062F \u0641\u0648\u0642 \u0627\u0644\u0633\u062D\u0627\u0628\u060C \u064A\u0631\u0641\u0639 \u0633\u0642\u0641\u0647 \u0636\u0648\u0621\u064F \u0634\u0645\u0633 \u0645\u0646\u0642\u0648\u0634\u0629\u060C \u0628\u0623\u0632\u0631\u0642 Nous \u0648\u0627\u0644\u0630\u0647\u0628\u064A",
    "aether-cyanotype": "\u062D\u0628\u0631 \u0623\u0632\u0631\u0642 Nous \u0645\u0646\u0642\u0651\u0637 \u0639\u0628\u0631 \u0627\u0644\u0648\u0631\u0642\u060C \u064A\u0646\u0633\u0627\u0628 \u0643\u0635\u0648\u0631\u0629 \u0644\u0627 \u062A\u0632\u0627\u0644 \u062A\u062A\u062D\u0645\u0636",
    "aether-aether": "\u0634\u0641\u0642 \u0642\u0637\u0628\u064A \u064A\u062A\u0642\u0648\u0633 \u0641\u0648\u0642 \u0642\u0645\u0645 \u0645\u062B\u0644\u062C\u0629\u060C \u0645\u0646\u0639\u0643\u0633\u064B\u0627 \u0641\u064A \u0628\u062D\u064A\u0631\u0629 \u062C\u0628\u0644\u064A\u0629 \u0633\u0627\u0643\u0646\u0629",
    "aether-alpenglow": "\u0633\u0644\u0627\u0633\u0644 \u062C\u0628\u0644\u064A\u0629 \u062A\u062A\u0644\u0627\u0634\u0649 \u0641\u064A \u063A\u0633\u0642 \u0628\u0646\u0641\u0633\u062C\u064A\u060C \u0648\u0636\u0628\u0627\u0628 \u0627\u0644\u0648\u0627\u062F\u064A \u064A\u062A\u0647\u0627\u062F\u0649 \u0628\u064A\u0646\u0647\u0627",
    "aether-event-horizon": "\u062B\u0642\u0628 \u0623\u0633\u0648\u062F \u064A\u0631\u062A\u062F\u064A \u0636\u0648\u0621\u0647: \u0627\u0644\u0642\u0631\u0635 \u0645\u0646\u062D\u0646\u064D \u0641\u064A \u062D\u0644\u0642\u0629 \u0645\u0644\u062A\u0647\u0628\u0629",
    "aether-earthrise": "\u0641\u062C\u0631 \u064A\u0628\u0632\u063A \u0641\u0648\u0642 \u062D\u0627\u0641\u0629 \u0627\u0644\u0639\u0627\u0644\u0645\u060C \u0648\u0623\u0636\u0648\u0627\u0621 \u0627\u0644\u0645\u062F\u0646 \u0639\u0644\u0649 \u0627\u0644\u062C\u0627\u0646\u0628 \u0627\u0644\u0644\u064A\u0644\u064A",
    "aether-selene": "\u0628\u062F\u0631 \u064A\u0645\u062F \u0637\u0631\u064A\u0642\u064B\u0627 \u0645\u0646 \u0627\u0644\u0636\u0648\u0621 \u0639\u0628\u0631 \u0628\u062D\u0631 \u0644\u064A\u0644\u064A \u0647\u0627\u062F\u0626",
    "aether-mirage": "\u0643\u062B\u0628\u0627\u0646 \u0641\u064A \u0627\u0644\u0633\u0627\u0639\u0629 \u0627\u0644\u0630\u0647\u0628\u064A\u0629\u060C \u0648\u0627\u0644\u0631\u0645\u0627\u0644 \u062A\u062A\u0637\u0627\u064A\u0631 \u0645\u0646 \u0642\u0645\u0645\u0647\u0627 \u0645\u0639 \u0627\u0644\u0631\u064A\u062D",
    "aether-above-the-clouds": "\u0628\u062D\u0631 \u0645\u0646 \u0627\u0644\u063A\u064A\u0648\u0645 \u0645\u0639 \u0623\u0648\u0644 \u0627\u0644\u0636\u0648\u0621\u060C \u0643\u0645\u0627 \u064A\u064F\u0631\u0649 \u0645\u0646 \u0645\u0642\u0639\u062F \u0627\u0644\u0646\u0627\u0641\u0630\u0629",
    "aether-after-hours": "\u0645\u062F\u064A\u0646\u0629 \u0646\u064A\u0648\u0646 \u062A\u062D\u062A \u0627\u0644\u0645\u0637\u0631\u060C \u0646\u0648\u0627\u0641\u0630\u0647\u0627 \u062A\u062A\u0636\u0627\u0639\u0641 \u0641\u064A \u0627\u0644\u0634\u0627\u0631\u0639 \u0627\u0644\u0645\u0628\u062A\u0644",
    "aether-hanami": "\u0623\u063A\u0635\u0627\u0646 \u0627\u0644\u0643\u0631\u0632 \u0641\u0648\u0642\u0643 \u0648\u0628\u062A\u0644\u0627\u062A \u062A\u062A\u0647\u0627\u062F\u0649 \u0639\u0628\u0631 \u0636\u0648\u0621 \u0627\u0644\u0631\u0628\u064A\u0639",
    "aether-helios": "\u0634\u0645\u0633 \u0645\u062E\u0637\u0637\u0629 \u0641\u0648\u0642 \u0634\u0628\u0643\u0629 \u0644\u0627 \u0646\u0647\u0627\u0626\u064A\u0629\u060C \u0645\u0646\u0642\u0651\u0637\u0629 \u0643\u0622\u0644\u0629 \u0623\u0644\u0639\u0627\u0628 \u0642\u062F\u064A\u0645\u0629",
    "aether-talaria": "\u0623\u062C\u0646\u062D\u0629 \u0641\u0636\u064A\u0629 \u0628\u0623\u0642\u0635\u0649 \u0633\u0631\u0639\u0629 \u0641\u0648\u0642 \u0628\u062D\u0631 \u0645\u0646 \u0627\u0644\u063A\u064A\u0648\u0645\u060C \u0648\u0627\u0644\u0631\u064A\u062D \u062A\u0646\u062A\u0632\u0639 \u0627\u0644\u0631\u064A\u0634",
    "aether-styx": "\u062E\u0637\u0648\u0637 \u0646\u0647\u0631 \u0645\u0638\u0644\u0645 \u062A\u0646\u0633\u0627\u0628 \u0628\u0628\u0637\u0621\u060C \u0648Hermes \u064A\u0631\u0634\u062F \u0627\u0644\u0637\u0631\u064A\u0642 \u0625\u0644\u0649 \u0627\u0644\u0636\u0641\u0629 \u0627\u0644\u0623\u062E\u0631\u0649",
    "aether-phosphor": "\u0637\u0631\u0641\u064A\u0629 Hermes \u0627\u0644\u0643\u0647\u0631\u0645\u0627\u0646\u064A\u0629 \u0627\u0644\u0643\u0644\u0627\u0633\u064A\u0643\u064A\u0629\u060C \u062A\u0645\u0637\u0631 \u062D\u0631\u0648\u0641\u064B\u0627 \u0646\u0635\u064A\u0629",
    "aether-caduceus-gold": "\u0634\u0631\u0627\u0631\u0627\u062A \u062A\u062A\u0635\u0627\u0639\u062F \u0641\u064A \u0630\u0647\u0628\u064A \u0648\u0628\u0631\u0648\u0646\u0632\u064A \u0631\u0627\u064A\u0629 Hermes\u060C \u0628\u062A\u0646\u0642\u064A\u0637 \u0627\u0644\u0628\u0643\u0633\u0644",
    "aether-folio": "\u062C\u0628\u0627\u0644 \u0628\u062D\u0628\u0631 \u0623\u062D\u0627\u062F\u064A \u0627\u0644\u0628\u062A \u0639\u0644\u0649 \u0627\u0644\u0648\u0631\u0642\u060C \u0643\u0635\u0641\u062D\u0629 \u0645\u0646 \u062F\u0641\u062A\u0631 \u0645\u064A\u062F\u0627\u0646\u064A \u0642\u062F\u064A\u0645",
    "aether-pocket": "\u0628\u062D\u0631 \u0645\u0642\u0645\u0631 \u0628\u0623\u0631\u0628\u0639 \u062F\u0631\u062C\u0627\u062A \u0645\u0646 \u0623\u062E\u0636\u0631 \u0623\u062C\u0647\u0632\u0629 \u0627\u0644\u0623\u0644\u0639\u0627\u0628 \u0627\u0644\u0645\u062D\u0645\u0648\u0644\u0629\u060C \u062E\u0634\u0646 \u0648\u0645\u0644\u064A\u0621 \u0628\u0627\u0644\u062D\u0646\u064A\u0646",
    "aether-solstice": "\u0623\u0637\u0648\u0644 \u0644\u064A\u0644\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u0648\u0644\u064A\u0645\u0628 \u0628\u0644\u0648\u0646 Hermes \u0627\u0644\u0643\u062D\u0644\u064A: \u062B\u0644\u062C \u0639\u0644\u0649 \u0627\u0644\u0645\u0639\u0628\u062F\u060C \u0648\u0623\u0648\u0644 \u0630\u0647\u0628 \u0627\u0644\u0634\u0645\u0633 \u064A\u0639\u0648\u062F",
    "aether-hestia": "\u0646\u0627\u0631 \u0625\u0644\u0647\u0629 \u0627\u0644\u0645\u0648\u0642\u062F \u0641\u064A \u0645\u0648\u0642\u062F \u062D\u062C\u0631\u064A\u060C \u0636\u0648\u0621 \u062F\u0627\u0641\u0626 \u0639\u0644\u0649 \u0627\u0644\u0637\u0648\u0628\u060C \u0648\u0635\u0642\u064A\u0639 \u0639\u0644\u0649 \u0627\u0644\u0632\u062C\u0627\u062C",
    "aether-boreas": "\u0631\u064A\u062D \u0627\u0644\u0634\u0645\u0627\u0644 \u0641\u0648\u0642 \u0627\u0644\u0633\u0644\u0627\u0633\u0644 \u0627\u0644\u062C\u0628\u0644\u064A\u0629: \u0639\u0627\u0635\u0641\u0629 \u062B\u0644\u062C\u064A\u0629 \u0628\u0627\u0644\u062D\u0628\u0631 \u0648\u0627\u0644\u0623\u0632\u0631\u0642 \u0627\u0644\u0628\u0627\u0647\u062A \u0639\u0644\u0649 \u0627\u0644\u0648\u0631\u0642",
    "aether-hyperborea": "\u0627\u0644\u0623\u0631\u0636 \u0648\u0631\u0627\u0621 \u0631\u064A\u062D \u0627\u0644\u0634\u0645\u0627\u0644: \u0634\u0641\u0642 \u0642\u0637\u0628\u064A \u0641\u064A \u062B\u0644\u0627\u062B \u0633\u062A\u0627\u0626\u0631 \u0641\u0648\u0642 \u062D\u0642\u0644 \u062B\u0644\u062C\u064A \u0648\u062D\u0627\u0641\u0629 \u0645\u0646 \u0627\u0644\u0635\u0646\u0648\u0628\u0631",
    "aether-saturnalia": "\u0644\u064A\u0644\u0629 \u0639\u064A\u062F \u0627\u0644\u0645\u064A\u0644\u0627\u062F: \u0634\u062C\u0631\u0629 \u0645\u0636\u0627\u0621\u0629 \u0628\u0646\u062C\u0645\u0629 \u0648\u0647\u062F\u0627\u064A\u0627\u060C \u0623\u0633\u0637\u062D \u0645\u062B\u0644\u062C\u0629\u060C \u0648\u0645\u0632\u0644\u062C\u0629 \u062A\u0639\u0628\u0631 \u0627\u0644\u0642\u0645\u0631 \u062D\u064A\u0646 \u062A\u0631\u0633\u0644",
    "aether-kairos": "\u0645\u0646\u062A\u0635\u0641 \u0627\u0644\u0644\u064A\u0644 \u0641\u0648\u0642 \u0645\u062F\u064A\u0646\u0629 \u0627\u0644\u0645\u0639\u0628\u062F\u060C \u0623\u0644\u0639\u0627\u0628 \u0646\u0627\u0631\u064A\u0629 \u0644\u0644\u062D\u0638\u0629 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629\u060C \u0644\u064A\u0644\u0629 \u0631\u0623\u0633 \u0627\u0644\u0633\u0646\u0629",
    "aether-pocket-winter": "\u062B\u0644\u062C \u0628\u0623\u0631\u0628\u0639 \u062F\u0631\u062C\u0627\u062A \u0645\u0646 \u0623\u062E\u0636\u0631 \u0623\u062C\u0647\u0632\u0629 \u0627\u0644\u0623\u0644\u0639\u0627\u0628 \u0627\u0644\u0645\u062D\u0645\u0648\u0644\u0629\u060C \u0635\u0646\u0648\u0628\u0631 \u0648\u0642\u0645\u0631 \u0645\u0646\u062E\u0641\u0636",
    "aether-evergreen-folio": "\u0628\u0633\u062A\u0627\u0646 \u0635\u0646\u0648\u0628\u0631 \u0628\u062D\u0628\u0631 \u0623\u062E\u0636\u0631 \u0646\u0627\u0639\u0645 \u0639\u0644\u0649 \u0648\u0631\u0642 \u062F\u0627\u0641\u0626\u060C \u0648\u0643\u0648\u062E \u0639\u0646\u062F \u0637\u0631\u0641\u0647\u060C \u0643\u062F\u0641\u062A\u0631 \u0645\u064A\u062F\u0627\u0646\u064A \u0634\u062A\u0648\u064A"
  }
};

// locales/de.json
var de_default = {
  common: {
    on: "An",
    off: "Aus",
    undo: "R\xFCckg\xE4ngig",
    apply: "Anwenden",
    gallery: "Galerie",
    cancel: "Abbrechen",
    resume: "Fortsetzen",
    settings: "Einstellungen",
    customise: "Anpassen",
    onNow: "Jetzt aktiv",
    delete: "L\xF6schen"
  },
  parts: {
    morning: "Morgen",
    evening: "Abend",
    night: "Nacht"
  },
  chip: {
    aria: "Aether-Theme: {name}",
    allSettings: "Alle Aether-Einstellungen",
    paused: "Zeitplan pausiert bis {time}",
    next: "{part}-Theme um {time}"
  },
  notice: {
    isOn: "{name} ist aktiv",
    motion: "Bewegung: {mode}",
    inComposer: "Deine Anfrage steht im Eingabefeld: Dr\xFCcke Enter, um sie an Hermes zu senden."
  },
  appearance: {
    title: "Lebendige Themes",
    isOn: "{name} ist aktiv.",
    desc: "Animierte Szenen von Aether, oder lass Hermes dein eigenes malen.",
    open: "Galerie \xF6ffnen",
    motion: "Bewegung"
  },
  palette: {
    gallery: "Aether: Theme-Galerie \xF6ffnen",
    off: "Aether: Hintergrund ausschalten",
    motion: "Aether: Bewegung wechseln (voll, ruhig, still)",
    schedule: "Aether: Theme-Zeitplan...",
    resume: "Aether: Theme-Zeitplan fortsetzen",
    describe: "Aether: Neues Theme beschreiben..."
  },
  prompt: {
    make: "Erstelle mir ein Aether-Theme f\xFCr Hermes Desktop: {want}",
    draft: "Erstelle mir ein Aether-Theme f\xFCr Hermes Desktop: "
  },
  settings: {
    motion: {
      title: "Bewegung",
      desc: "Voll animiert in der unten gew\xE4hlten Qualit\xE4t. Ruhig ist langsamer und leichter. Still malt ein Bild und h\xE4lt an.",
      full: "Voll",
      calm: "Ruhig",
      still: "Still"
    },
    living: {
      title: "Lebendige Szenen",
      desc: "Aus l\xE4sst die Szenen genau so, wie sie sind. Umgebung f\xFCgt Wetter hinzu und folgt deiner Uhr. Reaktiv antwortet au\xDFerdem darauf, was Hermes tut: ein Windsto\xDF beim Senden, ein Aufwallen beim Nachdenken, ein Aufleuchten, wenn die Antwort ankommt.",
      off: "Aus",
      ambient: "Umgebung",
      reactive: "Reaktiv"
    },
    touches: {
      label: "Schnee und Frost in der App",
      desc: "Schnee, der sich auf dem Eingabefeld t\xFCrmt, Frost auf dem Glas der Seitenleiste und Eiszapfen unter der Titelleiste, bei Themes, die sie haben. Klicke auf den Schnee, um ihn herunterzusto\xDFen, oder wische dar\xFCber, um ihn wegzuwischen."
    },
    chatSnow: {
      label: "Schnee auf dem Eingabefeld bei jedem Theme",
      desc: "L\xE4sst bei jedem Theme Schnee auf das Eingabefeld fallen und sich dort t\xFCrmen. Jedes Theme kann ihn unter Anpassen trotzdem ausschalten."
    },
    frostAll: {
      label: "Frost auf der Seitenleiste bei jedem Theme",
      desc: "Auf dem Glas der Seitenleiste bildet sich bei jedem Theme Frost, den du mit dem Zeiger wegwischen kannst. Jedes Theme kann ihn unter Anpassen trotzdem ausschalten."
    },
    seasonal: {
      label: "Wetter nach Jahreszeit",
      desc: "Von Dezember bis Februar schneit es an manchen Tagen in Szenen, zu denen es passt."
    },
    strength: {
      title: "St\xE4rke der Szene",
      desc: "Ausgewogen h\xE4lt den Textkontrast jedes Themes ein. Kr\xE4ftig l\xE4sst mehr von der Szene durch, sodass Text \xFCber den hellsten Stellen (ein Mond, eine Sonne) schwerer zu lesen sein kann. Ruhig eignet sich f\xFCr langes Lesen.",
      calm: "Ruhig",
      balanced: "Ausgewogen",
      vivid: "Kr\xE4ftig"
    },
    glass: {
      label: "Milchglas hinter der Seitenleiste",
      desc: "Mattiert die Szene hinter der Seitenleiste, damit ihr Text auf hellen Themes gut lesbar bleibt. Es folgt der St\xE4rke der Szene: dicker bei Ruhig, klarer bei Kr\xE4ftig."
    },
    glassTint: {
      label: "Glast\xF6nung",
      desc: "Wie viel von der Farbe des Themes das Glas tr\xE4gt. Weniger l\xE4sst mehr von der Szene durch."
    },
    glassBlur: {
      label: "Glasunsch\xE4rfe",
      desc: "Wie weich das Glas die Szene dahinter verschwimmen l\xE4sst."
    },
    glassShine: {
      label: "Glasglanz",
      desc: "Das Licht auf dem Glas: sein Rand, sein Schimmer und das Leuchten, das dem Zeiger folgt."
    },
    reduced: {
      label: "Reduzierte Bewegung des Systems beachten",
      on: "Dein System bittet um reduzierte Bewegung, daher stehen die Szenen still.",
      off: "Szenen anhalten, wann immer dein System um reduzierte Bewegung bittet."
    },
    pause: {
      label: "Pausieren, wenn Hermes im Hintergrund ist",
      desc: "Szenen ruhen immer, solange Hermes versteckt oder minimiert ist. Damit pausieren sie auch, w\xE4hrend eine andere App im Fokus ist."
    },
    pointer: {
      title: "Reaktion auf den Zeiger",
      desc: "Wie die Szene reagiert, w\xE4hrend sich dein Zeiger bewegt, und wie sie zur Ruhe kommt, wenn du zum Lesen anh\xE4ltst. Automatisch w\xE4hlt f\xFCr jede Szene eine Art: {modes}. Aus l\xE4sst die Szene still.",
      mode: "{name} ({note})",
      auto: "Automatisch",
      off: "Aus",
      lens: "Linse",
      ripples: "Wellen",
      well: "Schwerkraft",
      repel: "Absto\xDFen",
      wind: "Wind",
      lensNote: "die Szene biegt sich wie Glas um den Zeiger",
      ripplesNote: "eine Spur folgt dem Zeiger und Klicks senden Ringe aus",
      wellNote: "die Szene wird angezogen und wirbelt zum Zeiger hin",
      repelNote: "der Zeiger schiebt die Szene beiseite und Klicks senden eine Druckwelle aus",
      windNote: "der bewegte Zeiger weht die Szene mit"
    },
    quality: {
      title: "Qualit\xE4t",
      desc: "Bildrate und Aufl\xF6sung f\xFCr glatte Szenen. Gerasterte und Pixel-Szenen sind auf jeder Stufe scharf.",
      battery: "Akku",
      balanced: "Ausgewogen",
      high: "Hoch"
    },
    toast: {
      label: "Theme-Wechsel ank\xFCndigen",
      desc: "Ein kurzer Hinweis mit R\xFCckg\xE4ngig, wenn Hermes oder /aether dein Theme \xE4ndert."
    },
    gallery: {
      title: "Theme-Galerie",
      desc: "Voreinstellungen, Themes, die Hermes f\xFCr dich gemacht hat, installierte Themes anderer Kreativer und ein Feld, um ein neues zu beschreiben.",
      open: "Galerie \xF6ffnen"
    },
    section: {
      look: "Aussehen",
      speed: "Leistung",
      more: "Weitere"
    }
  },
  schedule: {
    toggle: "Theme nach Tageszeit wechseln",
    toggleDesc: "Wechselt die Themes im Laufe des Tages von selbst, in deiner Zeitzone. Eine laufende Antwort wird zuerst beendet, dann geht die Szene in die n\xE4chste \xFCber. W\xE4hlst du selbst ein Theme, pausiert der Zeitplan bis zum n\xE4chsten Wechsel.",
    two: "Tag und Nacht",
    three: "Morgen, Abend, Nacht",
    parts: "Tagesabschnitte",
    partsDesc: "Zwei Tagesabschnitte oder drei.",
    keep: "Aktuelles Theme behalten",
    computer: "Dieser Computer",
    computerZone: "Dieser Computer ({zone})",
    paused: "Pausiert, weil du {name} gew\xE4hlt hast. Er geht um {time} weiter.",
    until: "{part}: {name} bis {time}.",
    keeps: "{part} beh\xE4lt das aktive Theme bis {time}.",
    resumeNow: "Jetzt fortsetzen",
    startsAt: "{part} beginnt um",
    hours: "Stunden",
    minutes: "Minuten",
    themeOf: "{part}-Theme",
    slot: "{part}: {name}",
    zone: "Zeitzone",
    zoneDesc: "Folgt der Uhr dieses Computers, sofern du keine Zeitzone w\xE4hlst."
  },
  gallery: {
    sub: "Lebendige Themes f\xFCr Hermes. W\xE4hle eines aus, oder beschreibe den Look, den du willst, und Hermes malt eine Palette und eine bewegte Szene hinter deine Chats.",
    canPaint: "Hermes kann Themes malen",
    presetsOnly: "Nur Voreinstellungen in diesem Profil",
    connecting: "Verbinde",
    settingsAria: "Aether-Einstellungen",
    describe: "Ein Theme beschreiben",
    placeholder: "Beschreibe ein Theme und Hermes malt es. Eine Stimmung, ein Ort, eine Palette, eine Textur...",
    make: "Erstellen",
    noAgent: "Die Agenten-H\xE4lfte ist f\xFCr dieses Profil nicht aktiviert, daher kann Hermes noch keine neuen Themes malen. Voreinstellungen funktionieren trotzdem.",
    ideas: {
      sunset: "ein langsamer, gerasterter Sonnenuntergang \xFCber dem Meer",
      terminal: "mein Terminal, aber bernsteinfarben und mit Regen",
      space: "tiefer Weltraum, stille Sterne, Cyanotypie-Blau",
      gold: "Blattgold auf schwarzem Marmor",
      tokyo: "regnerisches Tokio bei Nacht, Neonspiegelungen",
      forest: "ein ruhiger Wald im Morgengrauen, weicher Halbton"
    },
    yours: "Deine Themes",
    yoursEmpty: "Noch nichts. Beschreibe oben ein Theme, sag Hermes in einem Chat, was du willst, oder \xE4ndere die Farben einer Voreinstellung.",
    community: "Von anderen Kreativen",
    communityNote: "Themes aus anderen Plugins, die du installiert hast. Klicke auf eines, um dorthin zu wechseln, oder f\xE4rbe seinen Akzent um. Sie bleiben das Werk ihrer Kreativen: Szenen und Stile geh\xF6ren ihnen.",
    winter: "Winter",
    presets: "Voreinstellungen",
    turnOff: "Hintergrund ausschalten",
    motionSettings: "Einstellungen f\xFCr Bewegung und Zeiger",
    motionNote: "Die Bewegung pausiert, solange Hermes verborgen ist, und folgt der Einstellung deines Systems f\xFCr reduzierte Bewegung.",
    applyTitle: "{name} anwenden",
    customiseAria: "{name} anpassen",
    customiseTitle: "Farben und Oberfl\xE4che anpassen",
    deleteAria: "{name} l\xF6schen",
    switchTo: "Zu {name} wechseln",
    yourAccent: "Dein Akzent",
    by: "von {name}",
    byRecoloured: "von {name}, umgef\xE4rbt",
    byRecolouredYou: "von {name}, von dir umgef\xE4rbt",
    recolourAria: "{name} umf\xE4rben",
    recolourTitle: "Akzent umf\xE4rben",
    pageAria: "Seite von {by} f\xFCr {plugin} \xF6ffnen",
    pageTitle: "Seite von {by}",
    deleteRecolour: "Diese Umf\xE4rbung l\xF6schen"
  },
  editor: {
    title: "Anpassen: {name}",
    desc: "\xC4ndere jede Farbe oder die Oberfl\xE4che. Aether h\xE4lt Text \xFCber der bewegten Szene lesbar und sagt dir, was es daf\xFCr verschieben musste.",
    needsAgent: "Zum Speichern braucht dieses Profil die Agenten-H\xE4lfte von Aether (Hermes Market oder F\xE4higkeiten, dann Plugins, Aether). Farben kannst du schon ausprobieren; zum Speichern schalte sie ein.",
    checkFailed: "Diese Farben konnten nicht gepr\xFCft werden.",
    saveFailed: "Das Theme konnte nicht gespeichert werden.",
    readable: "So lesbar, wie es ist: Nichts musste verschoben werden.",
    extras: "In diesem Theme",
    extraSnow: "Schnee und Frost",
    extraChatSnow: "Schnee auf dem Eingabefeld",
    extraFrost: "Frost auf der Seitenleiste",
    extraWeather: "Wetter",
    extraReactions: "Reaktionen",
    extraReactionsNote: "Reagiert beim Senden, auf Werkzeugaufrufe und Antworten",
    extrasNote: "Gilt sofort",
    checking: "Lesbarkeit wird gepr\xFCft...",
    name: "Name",
    rollTitle: "Neue Farben f\xFCr {name} aus einer Farbharmonie, mit gleichem Hell und Dunkel",
    roll: "Farben w\xFCrfeln",
    harmonyNote: "{harmony} Farben rund um {hue}.",
    theme: "Theme",
    background: "Hintergrund",
    accent: "Akzent",
    text: "Text",
    textAuto: "Text (automatisch)",
    scene: "Szene, ruhig bis hell",
    sceneColour: "Szenenfarbe {n}",
    addScene: "Szenenfarbe hinzuf\xFCgen",
    pick: "{label}: Farbe w\xE4hlen",
    hue: "{label}: Farbton",
    hex: "{label}: Hex-Wert",
    remove: "{label} entfernen",
    reset: "Zur\xFCcksetzen",
    saving: "Wird gespeichert...",
    update: "Aktualisieren und anwenden",
    save: "Speichern und anwenden",
    custom: "{name} (angepasst)",
    withFinish: "{name}, {finish}",
    finish: "Oberfl\xE4che",
    size: "Gr\xF6\xDFe",
    finishSize: "Gr\xF6\xDFe der Oberfl\xE4che",
    pattern: "Muster",
    ditherPattern: "Rastermuster",
    finishes: {
      none: "Glatt",
      dither: "Raster",
      halftone: "Halbton",
      ascii: "ASCII",
      braille: "Braille",
      grain: "K\xF6rnung",
      scanlines: "Scanlines",
      crt: "CRT",
      glitch: "Glitch",
      pixel: "Pixel"
    },
    finishWords: {
      none: "glatt",
      dither: "Raster",
      halftone: "Halbton",
      ascii: "ASCII",
      braille: "Braille",
      grain: "K\xF6rnung",
      scanlines: "Scanlines",
      crt: "CRT",
      glitch: "Glitch",
      pixel: "Pixel"
    },
    finishNotes: {
      none: "Glatte Farbe.",
      dither: "Geordnetes (Bayer-)Raster in den Szenenfarben, scharfe Pixel.",
      halftone: "Gedruckte Punkte, nach Helligkeit bemessen.",
      ascii: "Die Szene aus Textzeichen gezeichnet.",
      grain: "Glatte Farbe mit Filmkorn.",
      braille: "Die Szene aus Braillepunkten gezeichnet, gerastert.",
      scanlines: "Glatte Farbe mit Scanlines.",
      crt: "Ein alter Monitor: Scanlines, Phosphormaske, Farbs\xE4ume, gew\xF6lbtes Glas.",
      glitch: "Sauber, mit kurzen Signalaussetzern alle paar Sekunden.",
      pixel: "Grobe Mosaikpixel ohne Raster."
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "Blaues Rauschen"
    },
    harmonies: {
      analogous: "Analoge",
      complementary: "Komplement\xE4re",
      split: "Geteilt komplement\xE4re",
      triadic: "Triadische",
      monochrome: "Monochrome"
    },
    hues: {
      pink: "Rosa",
      red: "Rot",
      orange: "Orange",
      gold: "Gold",
      yellow: "Gelb",
      green: "Gr\xFCn",
      teal: "Petrol",
      cyan: "Cyan",
      blue: "Blau",
      violet: "Violett",
      magenta: "Magenta"
    }
  },
  recolour: {
    title: "Umf\xE4rben: {name}",
    experimental: "Experimentell",
    experimentalTitle: "Themes anderer Kreativer umzuf\xE4rben ist experimentell",
    desc: "W\xE4hle einen neuen Akzent f\xFCr Schaltfl\xE4chen, Links und Hervorhebungen. Alles andere bleibt so, wie es seine Kreativen gemacht haben, und die Umf\xE4rbung wird nur auf diesem Computer gespeichert. Themes anderer Kreativer umzuf\xE4rben ist experimentell: Wenn etwas komisch aussieht, l\xF6sche die Umf\xE4rbung, um zum Original zur\xFCckzukehren.",
    accents: "Akzentfarben",
    any: "Beliebige Farbe",
    chooseAny: "Eine beliebige Akzentfarbe w\xE4hlen",
    button: "Schaltfl\xE4che",
    link: "Ein hervorgehobener Link",
    own: "Das ist der eigene Akzent von {name}.",
    showing: "Das Fenster dahinter zeigt {name} mit {colour} als Akzent.",
    pickToSee: "W\xE4hle eine Farbe, um {name} damit zu sehen.",
    save: "Speichern und wechseln",
    swatches: {
      mono: "Mono",
      green: "GitHub-Gr\xFCn",
      cyan: "Cyber-Cyan",
      blue: "Nous-Blau",
      violet: "Ultraviolett",
      pink: "Barbie-Pink",
      red: "Elektrisches Rot",
      orange: "Signalorange"
    }
  },
  agent: {
    applied: "Im Hermes-Desktop-Fenster angewendet, das diesen Chat zeigt.",
    pending: "Gespeichert. Kein Hermes-Desktop-Fenster zeigt diesen Chat, daher wendet Hermes Desktop es an, wenn es sich das n\xE4chste Mal mit diesem Profil verbindet.",
    list: "Aether-Themes (anwenden mit /aether <name> oder /aether off):",
    offChoice: "Zur\xFCck zum vorherigen Theme",
    pick: "W\xE4hle ein lebendiges Theme",
    usage: "Verwendung: /aether <name> | /aether off | /aether list | /aether schedule. Oder bitte Hermes einfach um den Look, den du willst.",
    scheduleUsage: "Verwendung: /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "\xD6ffne diesen Chat in Hermes Desktop, um den Theme-Zeitplan zu \xE4ndern.",
    scheduleOpen: "Theme-Zeitplan in den Aether-Einstellungen ge\xF6ffnet.",
    scheduleOn: "Theme-Zeitplan an.",
    scheduleOff: "Theme-Zeitplan aus.",
    scheduleResume: "Theme-Zeitplan fortgesetzt.",
    offLive: "Aether-Hintergrund aus.",
    offPending: "Hermes Desktop schaltet den Hintergrund aus, sobald es sich verbindet.",
    unknown: "Kein Aether-Theme namens {name}. Versuche /aether list.",
    themeSet: "Aether: {name}.",
    notes: {
      text: "Text",
      mutedText: "Nebentext",
      accentName: "Akzent",
      lightened: "{name} von {old} auf {new} aufgehellt, damit er auf dem Hintergrund lesbar bleibt ({ratio}:1).",
      darkened: "{name} von {old} auf {new} abgedunkelt, damit er auf dem Hintergrund lesbar bleibt ({ratio}:1).",
      accentLightened: "{name} von {old} auf {new} aufgehellt, damit er auf dem Hintergrund sichtbar bleibt ({ratio}:1).",
      accentDarkened: "{name} von {old} auf {new} abgedunkelt, damit er auf dem Hintergrund sichtbar bleibt ({ratio}:1).",
      backgroundDarker: "Hintergrund von {old} auf {new} dunkler gemacht: Auf einem Mittelton kann Text nicht lesbar bleiben. Sein Farbton bleibt erhalten.",
      backgroundLighter: "Hintergrund von {old} auf {new} heller gemacht: Auf einem Mittelton kann Text nicht lesbar bleiben. Sein Farbton bleibt erhalten.",
      glass: "Das Glas \xFCber der Szene ist etwas dicker ({old} auf {new}), damit Text \xFCber ihrer hellsten Stelle lesbar bleibt ({ratio}:1).",
      softened: "Die Szene ist zu hell, um Text dar\xFCber lesbar zu halten, daher ist das Glas am dicksten und die Szenenfarben wurden um {percent} % zum Hintergrund hin abgeschw\xE4cht.",
      presetName: "Als {name} gespeichert: {preset} ist eine Voreinstellung, und Voreinstellungen behalten ihre eigenen Namen.",
      textPicked: "Textfarbe f\xFCr den neuen Hintergrund gew\xE4hlt.",
      calmest: "Die ruhigste Farbe der Szene passt jetzt zum neuen Hintergrund."
    }
  },
  presets: {
    "aether-olympus": "Ein Tempel \xFCber den Wolken, sein Dach vom Licht einer gravierten Sonne gehoben, in Nous-Blau und Gold",
    "aether-cyanotype": "Nous-blaue Tinte, durch Papier getupft, treibend wie ein Abzug, der sich noch entwickelt",
    "aether-aether": "Ein Polarlicht im Bogen \xFCber verschneiten Gipfeln, gespiegelt in einem stillen Bergsee",
    "aether-alpenglow": "Bergketten, die in eine violette D\xE4mmerung verblassen, Talnebel treibt zwischen ihnen",
    "aether-event-horizon": "Ein Schwarzes Loch, das sein eigenes Licht tr\xE4gt: die Scheibe zu einem brennenden Ring gebogen",
    "aether-earthrise": "Morgend\xE4mmerung \xFCber dem Rand der Welt, Stadtlichter auf der Nachtseite",
    "aether-selene": "Ein Vollmond legt eine Stra\xDFe aus Licht \xFCber ein stilles n\xE4chtliches Meer",
    "aether-mirage": "D\xFCnen in der goldenen Stunde, Sand weht im Wind von ihren K\xE4mmen",
    "aether-above-the-clouds": "Ein Wolkenmeer im ersten Licht, vom Fensterplatz aus gesehen",
    "aether-after-hours": "Eine Neonstadt im Regen, ihre Fenster doppelt in der nassen Stra\xDFe",
    "aether-hanami": "Kirschzweige \xFCber dir und Bl\xFCtenbl\xE4tter, die durch Fr\xFChlingslicht herabtreiben",
    "aether-helios": "Eine gestreifte Sonne \xFCber einem endlosen Gitter, gerastert wie ein alter Arcade-Automat",
    "aether-talaria": "Silberne Fl\xFCgel in voller Fahrt \xFCber einem Wolkenmeer, Federn vom Wind gel\xF6st",
    "aether-styx": "Dunkle Flusskonturen treiben langsam, Hermes weist den Weg hin\xFCber",
    "aether-phosphor": "Das klassische bernsteinfarbene Hermes-Terminal, regnend in Textzeichen",
    "aether-caduceus-gold": "Funken steigen im Gold bis Bronze des Hermes-Banners auf, pixelgerastert",
    "aether-folio": "Berge in Ein-Bit-Tinte auf Papier, wie eine Seite aus einem alten Feldtagebuch",
    "aether-pocket": "Mondbeschienenes Meer in vier T\xF6nen Handheld-Gr\xFCn, grob und nostalgisch",
    "aether-solstice": "Die l\xE4ngste Nacht auf dem Olymp in Hermes-Marineblau: Schnee auf dem Tempel, das erste Gold der Sonne kehrt zur\xFCck",
    "aether-hestia": "Das Feuer der Herdg\xF6ttin in einem steinernen Herd, warmes Licht auf dem Backstein, Frost auf den Scheiben",
    "aether-boreas": "Der Nordwind \xFCber den Bergketten: ein Schneesturm in Tinte und Blassblau auf Papier",
    "aether-hyperborea": "Das Land jenseits des Nordwinds: ein Polarlicht in drei Vorh\xE4ngen \xFCber einem Schneefeld und einem Kamm aus Kiefern",
    "aether-saturnalia": "Heiligabend: ein leuchtender Baum mit Stern und Geschenken, verschneite D\xE4cher und ein Schlitten vor dem Mond, wenn du sendest",
    "aether-kairos": "Mitternacht \xFCber der Tempelstadt, Feuerwerk f\xFCr den richtigen Moment, f\xFCr Silvester",
    "aether-pocket-winter": "Schnee in vier T\xF6nen Handheld-Gr\xFCn, Kiefern und ein tiefer Mond",
    "aether-evergreen-folio": "Ein Kiefernhain in weicher gr\xFCner Tinte auf warmem Papier, eine H\xFCtte an seinem Rand, wie ein winterliches Feldtagebuch"
  }
};

// locales/en.json
var en_default = {
  common: {
    on: "On",
    off: "Off",
    undo: "Undo",
    apply: "Apply",
    gallery: "Gallery",
    cancel: "Cancel",
    resume: "Resume",
    settings: "Settings",
    customise: "Customise",
    onNow: "On now",
    delete: "Delete"
  },
  parts: {
    morning: "Morning",
    evening: "Evening",
    night: "Night"
  },
  chip: {
    aria: "Aether theme: {name}",
    allSettings: "All Aether settings",
    paused: "Schedule paused until {time}",
    next: "{part} theme at {time}"
  },
  notice: {
    isOn: "{name} is on",
    motion: "Motion: {mode}",
    inComposer: "Your request is in the composer: press Enter to send it to Hermes."
  },
  appearance: {
    title: "Living themes",
    isOn: "{name} is on.",
    desc: "Animated scenes from Aether, or ask Hermes to paint your own.",
    open: "Open gallery",
    motion: "Motion"
  },
  palette: {
    gallery: "Aether: Open theme gallery",
    off: "Aether: Turn the backdrop off",
    motion: "Aether: Cycle motion (full, calm, still)",
    schedule: "Aether: Theme schedule...",
    resume: "Aether: Resume the theme schedule",
    describe: "Aether: Describe a new theme..."
  },
  prompt: {
    make: "Make me an Aether theme for Hermes Desktop: {want}",
    draft: "Make me an Aether theme for Hermes Desktop: "
  },
  settings: {
    motion: {
      title: "Motion",
      desc: "Full animates at the quality below. Calm is slower and lighter. Still paints one frame and stops.",
      full: "Full",
      calm: "Calm",
      still: "Still"
    },
    living: {
      title: "Living scenes",
      desc: "Off keeps scenes exactly as they are. Ambient adds weather and follows your clock. Reactive also answers what Hermes is doing: a gust when you send, a surge while it thinks, a flare when the reply lands.",
      off: "Off",
      ambient: "Ambient",
      reactive: "Reactive"
    },
    touches: {
      label: "Snow and frost on the app",
      desc: "Snow that piles up on the chat box, frost on the sidebar glass and icicles under the title bar, on themes that have them. Click the snow to knock it off, or swipe across it to wipe it clean."
    },
    chatSnow: {
      label: "Snow on the chat box for every theme",
      desc: "Lets snow fall and pile up on the chat box whatever theme is on. Each theme can still turn it off in Customise."
    },
    frostAll: {
      label: "Frost on the sidebar for every theme",
      desc: "Frost forms on the sidebar glass whatever theme is on, and you can wipe it away with the pointer. Each theme can still turn it off in Customise."
    },
    seasonal: {
      label: "Seasonal weather",
      desc: "From December to February, scenes that suit it get snow some days."
    },
    strength: {
      title: "Scene strength",
      desc: "Balanced keeps every theme's text contrast guarantee. Vivid lets more of the scene through, so text over the brightest spots (a moon, a sun) can be harder to read. Calm suits long reading.",
      calm: "Calm",
      balanced: "Balanced",
      vivid: "Vivid"
    },
    glass: {
      label: "Frosted glass behind the sidebar",
      desc: "Frosts the scene behind the sidebar so its text stays easy to read on bright themes. It follows Scene strength: thicker on Calm, clearer on Vivid."
    },
    glassTint: {
      label: "Glass tint",
      desc: "How much of the theme's colour the glass holds. Lower lets more of the scene through."
    },
    glassBlur: {
      label: "Glass blur",
      desc: "How softly the glass blurs the scene behind it."
    },
    glassShine: {
      label: "Glass shine",
      desc: "The light on the glass: its rim, its sheen and the glow that follows the pointer."
    },
    reduced: {
      label: "Follow the system's reduced motion",
      on: "Your system asks for reduced motion, so scenes are held still.",
      off: "Hold scenes still whenever your system asks for reduced motion."
    },
    pause: {
      label: "Pause when Hermes is in the background",
      desc: "Scenes always sleep while Hermes is hidden or minimised. This also pauses them while another app has focus."
    },
    pointer: {
      title: "Pointer reaction",
      desc: "How the scene reacts while your pointer moves, then settles when you stop to read. Auto picks one for each scene: {modes}. Off keeps the scene still.",
      mode: "{name} ({note})",
      auto: "Auto",
      off: "Off",
      lens: "Lens",
      ripples: "Ripples",
      well: "Gravity well",
      repel: "Repel",
      wind: "Wind",
      lensNote: "the scene bends around the pointer like glass",
      ripplesNote: "a wake follows the pointer and clicks send out rings",
      wellNote: "the scene is drawn in and swirls toward the pointer",
      repelNote: "the pointer pushes the scene aside and clicks send out a shock",
      windNote: "moving the pointer blows the scene along"
    },
    quality: {
      title: "Quality",
      desc: "Frame rate and render resolution for smooth scenes. Dithered and pixel scenes are crisp at every level.",
      battery: "Battery",
      balanced: "Balanced",
      high: "High"
    },
    toast: {
      label: "Announce theme changes",
      desc: "A short notice with Undo when Hermes or /aether changes your theme."
    },
    gallery: {
      title: "Theme gallery",
      desc: "Presets, themes Hermes made for you, themes from other creators you have installed, and a box to describe a new one.",
      open: "Open gallery"
    },
    section: {
      look: "Look",
      speed: "Performance",
      more: "More"
    }
  },
  schedule: {
    toggle: "Change theme by time of day",
    toggleDesc: "Switch themes on their own through the day, in your time zone. A reply in progress finishes first, then the scene dissolves into the next one. Picking a theme yourself pauses the schedule until the next change.",
    two: "Day and night",
    three: "Morning, evening, night",
    parts: "Parts of the day",
    partsDesc: "Two parts of the day, or three.",
    keep: "Keep the current theme",
    computer: "This computer",
    computerZone: "This computer ({zone})",
    paused: "Paused because you picked {name}. It picks up again at {time}.",
    until: "{part}: {name} until {time}.",
    keeps: "{part} keeps whatever theme is on until {time}.",
    resumeNow: "Resume now",
    startsAt: "{part} starts at",
    hours: "Hours",
    minutes: "Minutes",
    themeOf: "{part} theme",
    slot: "{part}: {name}",
    zone: "Time zone",
    zoneDesc: "Follows this computer's clock unless you pick a time zone."
  },
  gallery: {
    sub: "Living themes for Hermes. Pick one, or describe the look you want and Hermes paints a palette and a moving scene behind your chats.",
    canPaint: "Hermes can paint themes",
    presetsOnly: "Presets only on this profile",
    connecting: "Connecting",
    settingsAria: "Aether settings",
    describe: "Describe a theme",
    placeholder: "Describe a theme and Hermes will paint it. A mood, a place, a palette, a texture...",
    make: "Make it",
    noAgent: "The agent half is not enabled for this profile, so Hermes cannot paint new themes yet. Presets work either way.",
    ideas: {
      sunset: "a slow dithered sunset over the sea",
      terminal: "my terminal, but amber and raining",
      space: "deep space, quiet stars, cyanotype blue",
      gold: "gold leaf on black marble",
      tokyo: "rainy Tokyo at night, neon reflections",
      forest: "a calm forest at dawn, soft halftone"
    },
    yours: "Your themes",
    yoursEmpty: "Nothing yet. Describe a theme above, tell Hermes what you want in any chat, or change a preset's colours.",
    community: "From other creators",
    communityNote: "Themes from other plugins you have installed. Click one to switch to it, or recolour its accent. They stay their creators' work: the scenes and styles are theirs.",
    winter: "Winter",
    presets: "Presets",
    turnOff: "Turn the backdrop off",
    motionSettings: "Motion and pointer settings",
    motionNote: "Motion pauses while Hermes is hidden and follows your system's reduced-motion setting.",
    applyTitle: "Apply {name}",
    customiseAria: "Customise {name}",
    customiseTitle: "Customise colours and finish",
    deleteAria: "Delete {name}",
    switchTo: "Switch to {name}",
    yourAccent: "Your accent",
    by: "by {name}",
    byRecoloured: "by {name}, recoloured",
    byRecolouredYou: "by {name}, recoloured by you",
    recolourAria: "Recolour {name}",
    recolourTitle: "Recolour the accent",
    pageAria: "Open {by}'s page for {plugin}",
    pageTitle: "{by}'s page",
    deleteRecolour: "Delete this recolour"
  },
  editor: {
    title: "Customise: {name}",
    desc: "Change any colour or the finish. Aether keeps text readable over the moving scene and tells you what it had to move.",
    needsAgent: "Saving needs the Agent half of Aether on this profile (Hermes Market or Capabilities, then Plugins, Aether). You can try colours now; turn it on to save.",
    checkFailed: "These colours could not be checked.",
    saveFailed: "The theme could not be saved.",
    readable: "Readable as it is: nothing had to move.",
    extras: "In this theme",
    extraSnow: "Snow and frost",
    extraChatSnow: "Snow on the chat box",
    extraFrost: "Frost on the sidebar",
    extraWeather: "Weather",
    extraReactions: "Reactions",
    extraReactionsNote: "Reacts when you send, on tool calls and replies",
    extrasNote: "Applies right away",
    checking: "Checking readability...",
    name: "Name",
    rollTitle: "New colours for {name} from one colour harmony, keeping its light and dark",
    roll: "Randomize colours",
    harmonyNote: "{harmony} colours around {hue}.",
    theme: "Theme",
    background: "Background",
    accent: "Accent",
    text: "Text",
    textAuto: "Text (automatic)",
    scene: "Scene, calm to bright",
    sceneColour: "Scene colour {n}",
    addScene: "Add a scene colour",
    pick: "{label}: pick a colour",
    hue: "{label}: hue",
    hex: "{label}: hex value",
    remove: "Remove {label}",
    reset: "Reset",
    saving: "Saving...",
    update: "Update and apply",
    save: "Save and apply",
    custom: "{name} (custom)",
    withFinish: "{name}, {finish}",
    finish: "Finish",
    size: "Size",
    finishSize: "Finish size",
    pattern: "Pattern",
    ditherPattern: "Dither pattern",
    finishes: {
      none: "Smooth",
      dither: "Dither",
      halftone: "Halftone",
      ascii: "ASCII",
      braille: "Braille",
      grain: "Grain",
      scanlines: "Scanlines",
      crt: "CRT",
      glitch: "Glitch",
      pixel: "Pixel"
    },
    finishWords: {
      none: "smooth",
      dither: "dither",
      halftone: "halftone",
      ascii: "ASCII",
      braille: "braille",
      grain: "grain",
      scanlines: "scanlines",
      crt: "CRT",
      glitch: "glitch",
      pixel: "pixel"
    },
    finishNotes: {
      none: "Smooth colour.",
      dither: "Ordered (Bayer) dithering to the scene colours, crisp pixels.",
      halftone: "Printed dots sized by brightness.",
      ascii: "The scene drawn in text characters.",
      grain: "Smooth colour with film grain.",
      braille: "The scene drawn in braille dots, dithered.",
      scanlines: "Smooth colour with scanlines.",
      crt: "An old monitor: scanlines, phosphor mask, colour fringing, curved glass.",
      glitch: "Clean, with brief signal-loss bursts every few seconds.",
      pixel: "Chunky mosaic pixels without dithering."
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "Blue noise"
    },
    harmonies: {
      analogous: "Analogous",
      complementary: "Complementary",
      split: "Split complementary",
      triadic: "Triadic",
      monochrome: "Monochrome"
    },
    hues: {
      pink: "pink",
      red: "red",
      orange: "orange",
      gold: "gold",
      yellow: "yellow",
      green: "green",
      teal: "teal",
      cyan: "cyan",
      blue: "blue",
      violet: "violet",
      magenta: "magenta"
    }
  },
  recolour: {
    title: "Recolour: {name}",
    experimental: "Experimental",
    experimentalTitle: "Recolouring other creators' themes is experimental",
    desc: "Pick a new accent for buttons, links and highlights. Everything else stays as its creator made it, and the recolour is saved only on this computer. Recolouring other creators' themes is experimental: if anything looks off, delete the recolour to go back to the original.",
    accents: "Accent colours",
    any: "Any colour",
    chooseAny: "Choose any accent colour",
    button: "Button",
    link: "A highlighted link",
    own: "That is {name}'s own accent.",
    showing: "The window behind shows {name} with {colour} as its accent.",
    pickToSee: "Pick a colour to see {name} with it.",
    save: "Save and switch",
    swatches: {
      mono: "Mono",
      green: "GitHub green",
      cyan: "Cyber cyan",
      blue: "Nous blue",
      violet: "Ultraviolet",
      pink: "Barbie pink",
      red: "Electric red",
      orange: "Safety orange"
    }
  },
  agent: {
    applied: "Applied in the Hermes Desktop window viewing this chat.",
    pending: "Saved. No Hermes Desktop window is viewing this chat, so Hermes Desktop will apply it the next time it connects to this profile.",
    list: "Aether themes (apply with /aether <name>, or /aether off):",
    offChoice: "Back to the previous theme",
    pick: "Pick a living theme",
    usage: "Usage: /aether <name> | /aether off | /aether list | /aether schedule. Or just ask Hermes for the look you want.",
    scheduleUsage: "Usage: /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "Open Hermes Desktop on this chat to change the theme schedule.",
    scheduleOpen: "Opened the theme schedule in Aether's settings.",
    scheduleOn: "Theme schedule on.",
    scheduleOff: "Theme schedule off.",
    scheduleResume: "Theme schedule resumed.",
    offLive: "Aether backdrop off.",
    offPending: "Hermes Desktop will turn the backdrop off when it connects.",
    unknown: "No Aether theme called {name}. Try /aether list.",
    themeSet: "Aether: {name}.",
    notes: {
      text: "Text",
      mutedText: "Secondary text",
      accentName: "Accent",
      lightened: "{name} lightened from {old} to {new} so it stays readable on the background ({ratio}:1).",
      darkened: "{name} darkened from {old} to {new} so it stays readable on the background ({ratio}:1).",
      accentLightened: "{name} lightened from {old} to {new} so it stays visible on the background ({ratio}:1).",
      accentDarkened: "{name} darkened from {old} to {new} so it stays visible on the background ({ratio}:1).",
      backgroundDarker: "Background moved darker from {old} to {new}: text cannot stay readable on a mid-tone. Its hue is kept.",
      backgroundLighter: "Background moved lighter from {old} to {new}: text cannot stay readable on a mid-tone. Its hue is kept.",
      glass: "The glass over the scene is a little thicker ({old} to {new}) so text stays readable over its brightest part ({ratio}:1).",
      softened: "The scene is too bright to keep text readable over it, so the glass is at its thickest and the scene colours were softened {percent}% toward the background.",
      presetName: "Saved as {name}: {preset} is a preset, and presets keep their own names.",
      textPicked: "Text colour picked for the new background.",
      calmest: "The scene's calmest colour now matches the new background."
    }
  },
  presets: {
    "aether-olympus": "A temple above the clouds, its roof lifted on the light of an engraved sun, in Nous blue and gold",
    "aether-cyanotype": "Nous blue ink stippled through paper, drifting like a print still developing",
    "aether-aether": "An aurora arcing over snowy peaks, mirrored in a still mountain lake",
    "aether-alpenglow": "Ranges fading into a violet dusk, valley fog drifting between them",
    "aether-event-horizon": "A black hole wearing its own light: the disk bent into a burning ring",
    "aether-earthrise": "Dawn breaking over the edge of the world, city lights on the night side",
    "aether-selene": "A full moon laying a road of light across a quiet night sea",
    "aether-mirage": "Golden-hour dunes, sand streaming off their crests in the wind",
    "aether-above-the-clouds": "A sea of cloud at first light, seen from the window seat",
    "aether-after-hours": "A neon city in the rain, its windows doubled in the wet street",
    "aether-hanami": "Cherry boughs overhead and petals drifting down through spring light",
    "aether-helios": "A striped sun over an endless grid, dithered like an old arcade cabinet",
    "aether-talaria": "Silver wings at full speed over a sea of cloud, feathers torn loose by the wind",
    "aether-styx": "Dark river contours drifting slowly, Hermes guiding the way across",
    "aether-phosphor": "The classic Hermes amber terminal, raining in text characters",
    "aether-caduceus-gold": "Sparks rising in the gold-to-bronze of the Hermes banner, pixel dithered",
    "aether-folio": "Mountains in one-bit ink on paper, like a page from an old field journal",
    "aether-pocket": "Moonlit sea in four shades of handheld green, chunky and nostalgic",
    "aether-solstice": "The longest night on Olympus in Hermes navy: snow on the temple, the sun's first gold coming back",
    "aether-hestia": "The hearth goddess's fire in a stone hearth, warm light on the brick, frost on the panes",
    "aether-boreas": "The north wind over the ranges: a blizzard in ink and pale blue on paper",
    "aether-hyperborea": "The land beyond the north wind: an aurora in three curtains over a snowfield and a ridge of pines",
    "aether-saturnalia": "Christmas Eve: a lit tree with a star and presents, snowy rooftops, and a sleigh across the moon when you send",
    "aether-kairos": "Midnight over the temple city, fireworks for the right moment, for New Year's Eve",
    "aether-pocket-winter": "Snow in four shades of handheld green, pines and a low moon",
    "aether-evergreen-folio": "A pine grove in soft green ink on warm paper, a cabin at its edge, like a winter field journal"
  }
};

// locales/es.json
var es_default = {
  common: {
    on: "Activado",
    off: "Desactivado",
    undo: "Deshacer",
    apply: "Aplicar",
    gallery: "Galer\xEDa",
    cancel: "Cancelar",
    resume: "Reanudar",
    settings: "Ajustes",
    customise: "Personalizar",
    onNow: "Activo ahora",
    delete: "Eliminar"
  },
  parts: {
    morning: "Ma\xF1ana",
    evening: "Tarde",
    night: "Noche"
  },
  chip: {
    aria: "Tema de Aether: {name}",
    allSettings: "Todos los ajustes de Aether",
    paused: "Horario en pausa hasta las {time}",
    next: "{part}: tema a las {time}"
  },
  notice: {
    isOn: "{name} est\xE1 activado",
    motion: "Movimiento: {mode}",
    inComposer: "Tu petici\xF3n est\xE1 en el cuadro de texto: pulsa Intro para envi\xE1rsela a Hermes."
  },
  appearance: {
    title: "Temas vivos",
    isOn: "{name} est\xE1 activado.",
    desc: "Escenas animadas de Aether, o pide a Hermes que pinte la tuya.",
    open: "Abrir galer\xEDa",
    motion: "Movimiento"
  },
  palette: {
    gallery: "Aether: Abrir la galer\xEDa de temas",
    off: "Aether: Apagar el fondo",
    motion: "Aether: Cambiar movimiento (completo, tranquilo, quieto)",
    schedule: "Aether: Horario de temas...",
    resume: "Aether: Reanudar el horario de temas",
    describe: "Aether: Describir un tema nuevo..."
  },
  prompt: {
    make: "Hazme un tema de Aether para Hermes Desktop: {want}",
    draft: "Hazme un tema de Aether para Hermes Desktop: "
  },
  settings: {
    motion: {
      title: "Movimiento",
      desc: "Completo anima con la calidad de abajo. Tranquilo es m\xE1s lento y ligero. Quieto pinta un fotograma y se detiene.",
      full: "Completo",
      calm: "Tranquilo",
      still: "Quieto"
    },
    living: {
      title: "Escenas vivas",
      desc: "Desactivado deja las escenas tal como est\xE1n. Ambiente a\xF1ade tiempo atmosf\xE9rico y sigue tu reloj. Reactivo adem\xE1s responde a lo que hace Hermes: una r\xE1faga al enviar, un impulso mientras piensa, un destello cuando llega la respuesta.",
      off: "Desactivado",
      ambient: "Ambiente",
      reactive: "Reactivo"
    },
    touches: {
      label: "Nieve y escarcha en la app",
      desc: "Nieve que se acumula en el cuadro de texto, escarcha en el cristal de la barra lateral y car\xE1mbanos bajo la barra de t\xEDtulo, en los temas que los tienen. Haz clic en la nieve para tirarla, o pasa el dedo por encima para limpiarla."
    },
    chatSnow: {
      label: "Nieve en el cuadro de texto con cualquier tema",
      desc: "Hace que la nieve caiga y se acumule en el cuadro de texto sea cual sea el tema. Cada tema puede quitarla en Personalizar."
    },
    frostAll: {
      label: "Escarcha en la barra lateral con cualquier tema",
      desc: "La escarcha se forma en el cristal de la barra lateral sea cual sea el tema, y puedes limpiarla con el puntero. Cada tema puede quitarla en Personalizar."
    },
    seasonal: {
      label: "Tiempo de temporada",
      desc: "De diciembre a febrero, las escenas a las que les va bien tienen nieve algunos d\xEDas."
    },
    strength: {
      title: "Intensidad de la escena",
      desc: "Equilibrada mantiene la garant\xEDa de contraste del texto de cada tema. Viva deja pasar m\xE1s escena, as\xED que el texto sobre los puntos m\xE1s brillantes (una luna, un sol) puede costar m\xE1s de leer. Tranquila va bien para leer mucho rato.",
      calm: "Tranquila",
      balanced: "Equilibrada",
      vivid: "Viva"
    },
    glass: {
      label: "Cristal esmerilado tras la barra lateral",
      desc: "Esmerila la escena detr\xE1s de la barra lateral para que su texto se lea bien en temas claros. Sigue la intensidad de la escena: m\xE1s grueso con Tranquila, m\xE1s claro con Viva."
    },
    glassTint: {
      label: "Tinte del cristal",
      desc: "Cu\xE1nto color del tema lleva el cristal. Menos deja ver m\xE1s de la escena."
    },
    glassBlur: {
      label: "Desenfoque del cristal",
      desc: "Lo suave que el cristal desenfoca la escena que hay detr\xE1s."
    },
    glassShine: {
      label: "Brillo del cristal",
      desc: "La luz sobre el cristal: su borde, su reflejo y el brillo que sigue al puntero."
    },
    reduced: {
      label: "Seguir la reducci\xF3n de movimiento del sistema",
      on: "Tu sistema pide menos movimiento, as\xED que las escenas se quedan quietas.",
      off: "Dejar las escenas quietas cuando tu sistema pida menos movimiento."
    },
    pause: {
      label: "Pausar cuando Hermes est\xE9 en segundo plano",
      desc: "Las escenas siempre se duermen mientras Hermes est\xE1 oculto o minimizado. Esto tambi\xE9n las pausa mientras otra app tiene el foco."
    },
    pointer: {
      title: "Reacci\xF3n al puntero",
      desc: "C\xF3mo reacciona la escena mientras mueves el puntero, y c\xF3mo se calma cuando te paras a leer. Autom\xE1tico elige una para cada escena: {modes}. Desactivado deja la escena quieta.",
      mode: "{name} ({note})",
      auto: "Autom\xE1tico",
      off: "Desactivado",
      lens: "Lente",
      ripples: "Ondas",
      well: "Pozo de gravedad",
      repel: "Repeler",
      wind: "Viento",
      lensNote: "la escena se curva alrededor del puntero como un cristal",
      ripplesNote: "una estela sigue al puntero y los clics lanzan anillos",
      wellNote: "la escena se ve atra\xEDda y gira hacia el puntero",
      repelNote: "el puntero aparta la escena y los clics lanzan una onda expansiva",
      windNote: "mover el puntero arrastra la escena como el viento"
    },
    quality: {
      title: "Calidad",
      desc: "Velocidad de fotogramas y resoluci\xF3n de las escenas suaves. Las escenas tramadas y pixeladas se ven n\xEDtidas en cualquier nivel.",
      battery: "Bater\xEDa",
      balanced: "Equilibrada",
      high: "Alta"
    },
    toast: {
      label: "Avisar de los cambios de tema",
      desc: "Un aviso breve con Deshacer cuando Hermes o /aether cambian tu tema."
    },
    gallery: {
      title: "Galer\xEDa de temas",
      desc: "Ajustes predefinidos, temas que Hermes hizo para ti, temas de otros creadores que tienes instalados y un cuadro para describir uno nuevo.",
      open: "Abrir galer\xEDa"
    },
    section: {
      look: "Apariencia",
      speed: "Rendimiento",
      more: "M\xE1s"
    }
  },
  schedule: {
    toggle: "Cambiar de tema seg\xFAn la hora",
    toggleDesc: "Cambia de tema solo a lo largo del d\xEDa, en tu zona horaria. Una respuesta en curso termina primero y luego la escena se funde con la siguiente. Si eliges un tema t\xFA, el horario se pausa hasta el pr\xF3ximo cambio.",
    two: "D\xEDa y noche",
    three: "Ma\xF1ana, tarde, noche",
    parts: "Partes del d\xEDa",
    partsDesc: "Dos partes del d\xEDa, o tres.",
    keep: "Mantener el tema actual",
    computer: "Este ordenador",
    computerZone: "Este ordenador ({zone})",
    paused: "En pausa porque elegiste {name}. Vuelve a las {time}.",
    until: "{part}: {name} hasta las {time}.",
    keeps: "{part}: se mantiene el tema que est\xE9 activo hasta las {time}.",
    resumeNow: "Reanudar ahora",
    startsAt: "{part} empieza a las",
    hours: "Horas",
    minutes: "Minutos",
    themeOf: "Tema de {part}",
    slot: "{part}: {name}",
    zone: "Zona horaria",
    zoneDesc: "Sigue el reloj de este ordenador salvo que elijas una zona horaria."
  },
  gallery: {
    sub: "Temas vivos para Hermes. Elige uno, o describe el estilo que quieres y Hermes pinta una paleta y una escena en movimiento detr\xE1s de tus chats.",
    canPaint: "Hermes puede pintar temas",
    presetsOnly: "Solo predefinidos en este perfil",
    connecting: "Conectando",
    settingsAria: "Ajustes de Aether",
    describe: "Describe un tema",
    placeholder: "Describe un tema y Hermes lo pintar\xE1. Un ambiente, un lugar, una paleta, una textura...",
    make: "Crearlo",
    noAgent: "La mitad de agente no est\xE1 activada en este perfil, as\xED que Hermes a\xFAn no puede pintar temas nuevos. Los predefinidos funcionan igual.",
    ideas: {
      sunset: "una puesta de sol lenta y tramada sobre el mar",
      terminal: "mi terminal, pero en \xE1mbar y lloviendo",
      space: "espacio profundo, estrellas tranquilas, azul cianotipia",
      gold: "pan de oro sobre m\xE1rmol negro",
      tokyo: "Tokio lluvioso de noche, reflejos de ne\xF3n",
      forest: "un bosque tranquilo al amanecer, semitono suave"
    },
    yours: "Tus temas",
    yoursEmpty: "Todav\xEDa nada. Describe un tema arriba, dile a Hermes lo que quieres en cualquier chat o cambia los colores de un predefinido.",
    community: "De otros creadores",
    communityNote: "Temas de otros plugins que tienes instalados. Haz clic en uno para cambiar a \xE9l, o cambia el color de su acento. Siguen siendo obra de sus creadores: las escenas y los estilos son suyos.",
    winter: "Invierno",
    presets: "Predefinidos",
    turnOff: "Apagar el fondo",
    motionSettings: "Ajustes de movimiento y puntero",
    motionNote: "El movimiento se pausa mientras Hermes est\xE1 oculto y sigue el ajuste de movimiento reducido de tu sistema.",
    applyTitle: "Aplicar {name}",
    customiseAria: "Personalizar {name}",
    customiseTitle: "Personalizar colores y acabado",
    deleteAria: "Eliminar {name}",
    switchTo: "Cambiar a {name}",
    yourAccent: "Tu acento",
    by: "de {name}",
    byRecoloured: "de {name}, con otro color",
    byRecolouredYou: "de {name}, con otro color tuyo",
    recolourAria: "Cambiar el color de {name}",
    recolourTitle: "Cambiar el color del acento",
    pageAria: "Abrir la p\xE1gina de {by} para {plugin}",
    pageTitle: "P\xE1gina de {by}",
    deleteRecolour: "Eliminar este cambio de color"
  },
  editor: {
    title: "Personalizar: {name}",
    desc: "Cambia cualquier color o el acabado. Aether mantiene el texto legible sobre la escena en movimiento y te dice qu\xE9 tuvo que ajustar.",
    needsAgent: "Para guardar hace falta la mitad de agente de Aether en este perfil (Hermes Market o Capacidades, luego Plugins, Aether). Ya puedes probar colores; act\xEDvala para guardar.",
    checkFailed: "No se pudieron comprobar estos colores.",
    saveFailed: "No se pudo guardar el tema.",
    readable: "Legible tal cual: no hubo que ajustar nada.",
    extras: "En este tema",
    extraSnow: "Nieve y escarcha",
    extraChatSnow: "Nieve en el cuadro de texto",
    extraFrost: "Escarcha en la barra lateral",
    extraWeather: "Clima",
    extraReactions: "Reacciones",
    extraReactionsNote: "Reacciona al enviar, a las llamadas a herramientas y a las respuestas",
    extrasNote: "Se aplica al instante",
    checking: "Comprobando la legibilidad...",
    name: "Nombre",
    rollTitle: "Colores nuevos para {name} a partir de una armon\xEDa de color, conservando sus claros y oscuros",
    roll: "Colores al azar",
    harmonyNote: "Colores {harmony} en torno al tono {hue}.",
    theme: "Tema",
    background: "Fondo",
    accent: "Acento",
    text: "Texto",
    textAuto: "Texto (autom\xE1tico)",
    scene: "Escena, de tranquila a brillante",
    sceneColour: "Color de escena {n}",
    addScene: "A\xF1adir un color de escena",
    pick: "{label}: elegir un color",
    hue: "{label}: tono",
    hex: "{label}: valor hexadecimal",
    remove: "Quitar {label}",
    reset: "Restablecer",
    saving: "Guardando...",
    update: "Actualizar y aplicar",
    save: "Guardar y aplicar",
    custom: "{name} (personalizado)",
    withFinish: "{name}, {finish}",
    finish: "Acabado",
    size: "Tama\xF1o",
    finishSize: "Tama\xF1o del acabado",
    pattern: "Patr\xF3n",
    ditherPattern: "Patr\xF3n de tramado",
    finishes: {
      none: "Suave",
      dither: "Tramado",
      halftone: "Semitono",
      ascii: "ASCII",
      braille: "Braille",
      grain: "Grano",
      scanlines: "L\xEDneas de barrido",
      crt: "CRT",
      glitch: "Glitch",
      pixel: "P\xEDxel"
    },
    finishWords: {
      none: "suave",
      dither: "tramado",
      halftone: "semitono",
      ascii: "ASCII",
      braille: "braille",
      grain: "grano",
      scanlines: "l\xEDneas de barrido",
      crt: "CRT",
      glitch: "glitch",
      pixel: "p\xEDxel"
    },
    finishNotes: {
      none: "Color suave.",
      dither: "Tramado ordenado (Bayer) con los colores de la escena, p\xEDxeles n\xEDtidos.",
      halftone: "Puntos impresos que crecen con el brillo.",
      ascii: "La escena dibujada con caracteres de texto.",
      grain: "Color suave con grano de pel\xEDcula.",
      braille: "La escena dibujada con puntos braille, tramada.",
      scanlines: "Color suave con l\xEDneas de barrido.",
      crt: "Un monitor antiguo: l\xEDneas de barrido, m\xE1scara de f\xF3sforo, halos de color, cristal curvo.",
      glitch: "Limpio, con breves cortes de se\xF1al cada pocos segundos.",
      pixel: "P\xEDxeles grandes de mosaico sin tramado."
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "Ruido azul"
    },
    harmonies: {
      analogous: "an\xE1logos",
      complementary: "complementarios",
      split: "complementarios divididos",
      triadic: "tri\xE1dicos",
      monochrome: "monocromos"
    },
    hues: {
      pink: "rosa",
      red: "rojo",
      orange: "naranja",
      gold: "dorado",
      yellow: "amarillo",
      green: "verde",
      teal: "verde azulado",
      cyan: "cian",
      blue: "azul",
      violet: "violeta",
      magenta: "magenta"
    }
  },
  recolour: {
    title: "Cambiar color: {name}",
    experimental: "Experimental",
    experimentalTitle: "Cambiar el color de temas de otros creadores es experimental",
    desc: "Elige un acento nuevo para botones, enlaces y resaltados. Todo lo dem\xE1s queda como lo hizo su creador, y el cambio de color se guarda solo en este ordenador. Cambiar el color de temas de otros creadores es experimental: si algo se ve raro, elimina el cambio de color para volver al original.",
    accents: "Colores de acento",
    any: "Cualquier color",
    chooseAny: "Elegir cualquier color de acento",
    button: "Bot\xF3n",
    link: "Un enlace resaltado",
    own: "Ese es el acento propio de {name}.",
    showing: "La ventana de detr\xE1s muestra {name} con {colour} como acento.",
    pickToSee: "Elige un color para ver {name} con \xE9l.",
    save: "Guardar y cambiar",
    swatches: {
      mono: "Mono",
      green: "Verde GitHub",
      cyan: "Cian ciber",
      blue: "Azul Nous",
      violet: "Ultravioleta",
      pink: "Rosa Barbie",
      red: "Rojo el\xE9ctrico",
      orange: "Naranja de seguridad"
    }
  },
  agent: {
    applied: "Aplicado en la ventana de Hermes Desktop que muestra este chat.",
    pending: "Guardado. Ninguna ventana de Hermes Desktop muestra este chat, as\xED que Hermes Desktop lo aplicar\xE1 la pr\xF3xima vez que se conecte a este perfil.",
    list: "Temas de Aether (aplica con /aether <name>, o /aether off):",
    offChoice: "Volver al tema anterior",
    pick: "Elige un tema vivo",
    usage: "Uso: /aether <name> | /aether off | /aether list | /aether schedule. O simplemente pide a Hermes el estilo que quieres.",
    scheduleUsage: "Uso: /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "Abre este chat en Hermes Desktop para cambiar el horario de temas.",
    scheduleOpen: "Horario de temas abierto en los ajustes de Aether.",
    scheduleOn: "Horario de temas activado.",
    scheduleOff: "Horario de temas desactivado.",
    scheduleResume: "Horario de temas reanudado.",
    offLive: "Fondo de Aether apagado.",
    offPending: "Hermes Desktop apagar\xE1 el fondo cuando se conecte.",
    unknown: "No hay ning\xFAn tema de Aether llamado {name}. Prueba /aether list.",
    themeSet: "Aether: {name}.",
    notes: {
      text: "Texto",
      mutedText: "Texto secundario",
      accentName: "Acento",
      lightened: "{name} aclarado de {old} a {new} para que siga legible sobre el fondo ({ratio}:1).",
      darkened: "{name} oscurecido de {old} a {new} para que siga legible sobre el fondo ({ratio}:1).",
      accentLightened: "{name} aclarado de {old} a {new} para que siga visible sobre el fondo ({ratio}:1).",
      accentDarkened: "{name} oscurecido de {old} a {new} para que siga visible sobre el fondo ({ratio}:1).",
      backgroundDarker: "Fondo oscurecido de {old} a {new}: el texto no puede seguir legible sobre un tono medio. Se mantiene su tono.",
      backgroundLighter: "Fondo aclarado de {old} a {new}: el texto no puede seguir legible sobre un tono medio. Se mantiene su tono.",
      glass: "El cristal sobre la escena es un poco m\xE1s grueso ({old} a {new}) para que el texto siga legible sobre su parte m\xE1s brillante ({ratio}:1).",
      softened: "La escena es demasiado brillante para mantener el texto legible, as\xED que el cristal est\xE1 al m\xE1ximo y los colores de la escena se suavizaron un {percent} % hacia el fondo.",
      presetName: "Guardado como {name}: {preset} es un predefinido, y los predefinidos conservan su nombre.",
      textPicked: "Color del texto elegido para el fondo nuevo.",
      calmest: "El color m\xE1s tranquilo de la escena ahora coincide con el fondo nuevo."
    }
  },
  presets: {
    "aether-olympus": "Un templo sobre las nubes, con el tejado alzado por la luz de un sol grabado, en azul Nous y oro",
    "aether-cyanotype": "Tinta azul Nous punteada sobre papel, que flota como una copia que a\xFAn se est\xE1 revelando",
    "aether-aether": "Una aurora en arco sobre cumbres nevadas, reflejada en un lago de monta\xF1a en calma",
    "aether-alpenglow": "Cordilleras que se desvanecen en un atardecer violeta, con niebla del valle flotando entre ellas",
    "aether-event-horizon": "Un agujero negro vestido con su propia luz: el disco curvado en un anillo ardiente",
    "aether-earthrise": "El amanecer asomando por el borde del mundo, luces de ciudades en la cara nocturna",
    "aether-selene": "Una luna llena que traza un camino de luz sobre un mar nocturno en calma",
    "aether-mirage": "Dunas en la hora dorada, con la arena volando de sus crestas al viento",
    "aether-above-the-clouds": "Un mar de nubes con la primera luz, visto desde la ventanilla",
    "aether-after-hours": "Una ciudad de ne\xF3n bajo la lluvia, con sus ventanas duplicadas en la calle mojada",
    "aether-hanami": "Ramas de cerezo sobre tu cabeza y p\xE9talos cayendo a trav\xE9s de la luz de primavera",
    "aether-helios": "Un sol a rayas sobre una cuadr\xEDcula infinita, tramado como una vieja m\xE1quina recreativa",
    "aether-talaria": "Alas plateadas a toda velocidad sobre un mar de nubes, con plumas arrancadas por el viento",
    "aether-styx": "Contornos de un r\xEDo oscuro que fluyen despacio, con Hermes guiando la traves\xEDa",
    "aether-phosphor": "La cl\xE1sica terminal \xE1mbar de Hermes, lloviendo caracteres de texto",
    "aether-caduceus-gold": "Chispas que suben en el oro y bronce del estandarte de Hermes, tramadas en p\xEDxeles",
    "aether-folio": "Monta\xF1as en tinta de un bit sobre papel, como una p\xE1gina de un viejo cuaderno de campo",
    "aether-pocket": "Un mar a la luz de la luna en cuatro tonos de verde de consola port\xE1til, pixelado y nost\xE1lgico",
    "aether-solstice": "La noche m\xE1s larga en el Olimpo en azul marino Hermes: nieve sobre el templo y el primer oro del sol que vuelve",
    "aether-hestia": "El fuego de la diosa del hogar en una chimenea de piedra, luz c\xE1lida sobre el ladrillo, escarcha en los cristales",
    "aether-boreas": "El viento del norte sobre las monta\xF1as: una ventisca en tinta y azul p\xE1lido sobre papel",
    "aether-hyperborea": "La tierra m\xE1s all\xE1 del viento del norte: una aurora en tres cortinas sobre un campo nevado y una cresta de pinos",
    "aether-saturnalia": "Nochebuena: un \xE1rbol iluminado con su estrella y regalos, tejados nevados y un trineo que cruza la luna cuando env\xEDas",
    "aether-kairos": "Medianoche sobre la ciudad del templo, fuegos artificiales para el momento justo, para Nochevieja",
    "aether-pocket-winter": "Nieve en cuatro tonos de verde de consola port\xE1til, pinos y una luna baja",
    "aether-evergreen-folio": "Un pinar en tinta verde suave sobre papel c\xE1lido, una caba\xF1a en su linde, como un cuaderno de campo de invierno"
  }
};

// locales/fr.json
var fr_default = {
  common: {
    on: "Activ\xE9",
    off: "D\xE9sactiv\xE9",
    undo: "Annuler",
    apply: "Appliquer",
    gallery: "Galerie",
    cancel: "Annuler",
    resume: "Reprendre",
    settings: "R\xE9glages",
    customise: "Personnaliser",
    onNow: "Actif",
    delete: "Supprimer"
  },
  parts: {
    morning: "Matin",
    evening: "Soir",
    night: "Nuit"
  },
  chip: {
    aria: "Th\xE8me Aether : {name}",
    allSettings: "Tous les r\xE9glages d'Aether",
    paused: "Programme en pause jusqu'\xE0 {time}",
    next: "{part} : th\xE8me \xE0 {time}"
  },
  notice: {
    isOn: "{name} est activ\xE9",
    motion: "Mouvement : {mode}",
    inComposer: "Ta demande est dans la zone de saisie : appuie sur Entr\xE9e pour l'envoyer \xE0 Hermes."
  },
  appearance: {
    title: "Th\xE8mes vivants",
    isOn: "{name} est activ\xE9.",
    desc: "Des sc\xE8nes anim\xE9es d'Aether, ou demande \xE0 Hermes de peindre la tienne.",
    open: "Ouvrir la galerie",
    motion: "Mouvement"
  },
  palette: {
    gallery: "Aether : Ouvrir la galerie de th\xE8mes",
    off: "Aether : D\xE9sactiver le fond",
    motion: "Aether : Changer le mouvement (complet, calme, immobile)",
    schedule: "Aether : Programme des th\xE8mes...",
    resume: "Aether : Reprendre le programme des th\xE8mes",
    describe: "Aether : D\xE9crire un nouveau th\xE8me..."
  },
  prompt: {
    make: "Cr\xE9e-moi un th\xE8me Aether pour Hermes Desktop : {want}",
    draft: "Cr\xE9e-moi un th\xE8me Aether pour Hermes Desktop : "
  },
  settings: {
    motion: {
      title: "Mouvement",
      desc: "Complet anime \xE0 la qualit\xE9 choisie plus bas. Calme est plus lent et plus l\xE9ger. Immobile peint une image et s'arr\xEAte.",
      full: "Complet",
      calm: "Calme",
      still: "Immobile"
    },
    living: {
      title: "Sc\xE8nes vivantes",
      desc: "D\xE9sactiv\xE9 laisse les sc\xE8nes telles quelles. Ambiance ajoute la m\xE9t\xE9o et suit ton horloge. R\xE9actif r\xE9pond aussi \xE0 ce que fait Hermes : une rafale quand tu envoies, un \xE9lan pendant qu'il r\xE9fl\xE9chit, un \xE9clat quand la r\xE9ponse arrive.",
      off: "D\xE9sactiv\xE9",
      ambient: "Ambiance",
      reactive: "R\xE9actif"
    },
    touches: {
      label: "Neige et givre sur l'app",
      desc: "De la neige qui s'entasse sur la zone de saisie, du givre sur la vitre de la barre lat\xE9rale et des stalactites sous la barre de titre, sur les th\xE8mes qui en ont. Clique sur la neige pour la faire tomber, ou balaie-la pour l'effacer."
    },
    chatSnow: {
      label: "Neige sur la zone de saisie pour tous les th\xE8mes",
      desc: "Fait tomber la neige et l'entasse sur la zone de saisie, quel que soit le th\xE8me. Chaque th\xE8me peut toujours la couper dans Personnaliser."
    },
    frostAll: {
      label: "Givre sur la barre lat\xE9rale pour tous les th\xE8mes",
      desc: "Le givre se forme sur la vitre de la barre lat\xE9rale quel que soit le th\xE8me, et tu peux l'effacer avec le pointeur. Chaque th\xE8me peut toujours le couper dans Personnaliser."
    },
    seasonal: {
      label: "M\xE9t\xE9o de saison",
      desc: "De d\xE9cembre \xE0 f\xE9vrier, les sc\xE8nes qui s'y pr\xEAtent ont de la neige certains jours."
    },
    strength: {
      title: "Intensit\xE9 de la sc\xE8ne",
      desc: "\xC9quilibr\xE9 garantit le contraste du texte de chaque th\xE8me. Vif laisse passer davantage la sc\xE8ne, si bien que le texte sur les zones les plus claires (une lune, un soleil) peut \xEAtre plus difficile \xE0 lire. Calme convient aux longues lectures.",
      calm: "Calme",
      balanced: "\xC9quilibr\xE9",
      vivid: "Vif"
    },
    glass: {
      label: "Verre d\xE9poli derri\xE8re la barre lat\xE9rale",
      desc: "D\xE9polit la sc\xE8ne derri\xE8re la barre lat\xE9rale pour que son texte reste lisible sur les th\xE8mes clairs. Il suit l'intensit\xE9 de la sc\xE8ne : plus \xE9pais en Calme, plus clair en Vif."
    },
    glassTint: {
      label: "Teinte de la vitre",
      desc: "La part de la couleur du th\xE8me que garde la vitre. Moins laisse passer davantage la sc\xE8ne."
    },
    glassBlur: {
      label: "Flou de la vitre",
      desc: "La douceur avec laquelle la vitre floute la sc\xE8ne derri\xE8re elle."
    },
    glassShine: {
      label: "\xC9clat de la vitre",
      desc: "La lumi\xE8re sur la vitre : son bord, son reflet et la lueur qui suit le pointeur."
    },
    reduced: {
      label: "Suivre la r\xE9duction des animations du syst\xE8me",
      on: "Ton syst\xE8me demande moins d'animations, donc les sc\xE8nes restent immobiles.",
      off: "Garder les sc\xE8nes immobiles quand ton syst\xE8me demande moins d'animations."
    },
    pause: {
      label: "Mettre en pause quand Hermes est en arri\xE8re-plan",
      desc: "Les sc\xE8nes dorment toujours quand Hermes est masqu\xE9 ou r\xE9duit. Cette option les met aussi en pause quand une autre app est au premier plan."
    },
    pointer: {
      title: "R\xE9action au pointeur",
      desc: "Comment la sc\xE8ne r\xE9agit quand ton pointeur bouge, puis se pose quand tu t'arr\xEAtes pour lire. Auto en choisit une pour chaque sc\xE8ne : {modes}. D\xE9sactiv\xE9 laisse la sc\xE8ne immobile.",
      mode: "{name} ({note})",
      auto: "Auto",
      off: "D\xE9sactiv\xE9",
      lens: "Lentille",
      ripples: "Ondes",
      well: "Puits de gravit\xE9",
      repel: "Repousser",
      wind: "Vent",
      lensNote: "la sc\xE8ne se courbe autour du pointeur comme du verre",
      ripplesNote: "un sillage suit le pointeur et les clics envoient des cercles",
      wellNote: "la sc\xE8ne est attir\xE9e et tourbillonne vers le pointeur",
      repelNote: "le pointeur \xE9carte la sc\xE8ne et les clics envoient une onde de choc",
      windNote: "d\xE9placer le pointeur souffle la sc\xE8ne"
    },
    quality: {
      title: "Qualit\xE9",
      desc: "Fr\xE9quence d'images et r\xE9solution des sc\xE8nes lisses. Les sc\xE8nes tram\xE9es et pixelis\xE9es restent nettes \xE0 chaque niveau.",
      battery: "Batterie",
      balanced: "\xC9quilibr\xE9e",
      high: "Haute"
    },
    toast: {
      label: "Annoncer les changements de th\xE8me",
      desc: "Un court avis avec Annuler quand Hermes ou /aether change ton th\xE8me."
    },
    gallery: {
      title: "Galerie de th\xE8mes",
      desc: "Les pr\xE9r\xE9glages, les th\xE8mes qu'Hermes a faits pour toi, les th\xE8mes d'autres cr\xE9ateurs que tu as install\xE9s, et un champ pour en d\xE9crire un nouveau.",
      open: "Ouvrir la galerie"
    },
    section: {
      look: "Apparence",
      speed: "Performances",
      more: "Plus"
    }
  },
  schedule: {
    toggle: "Changer de th\xE8me selon l'heure",
    toggleDesc: "Change de th\xE8me tout seul au fil de la journ\xE9e, dans ton fuseau horaire. Une r\xE9ponse en cours se termine d'abord, puis la sc\xE8ne se fond dans la suivante. Choisir un th\xE8me toi-m\xEAme met le programme en pause jusqu'au prochain changement.",
    two: "Jour et nuit",
    three: "Matin, soir, nuit",
    parts: "Moments de la journ\xE9e",
    partsDesc: "Deux moments de la journ\xE9e, ou trois.",
    keep: "Garder le th\xE8me actuel",
    computer: "Cet ordinateur",
    computerZone: "Cet ordinateur ({zone})",
    paused: "En pause parce que tu as choisi {name}. Il reprend \xE0 {time}.",
    until: "{part} : {name} jusqu'\xE0 {time}.",
    keeps: "{part} : le th\xE8me actif reste jusqu'\xE0 {time}.",
    resumeNow: "Reprendre maintenant",
    startsAt: "{part} commence \xE0",
    hours: "Heures",
    minutes: "Minutes",
    themeOf: "Th\xE8me : {part}",
    slot: "{part} : {name}",
    zone: "Fuseau horaire",
    zoneDesc: "Suit l'horloge de cet ordinateur, sauf si tu choisis un fuseau horaire."
  },
  gallery: {
    sub: "Des th\xE8mes vivants pour Hermes. Choisis-en un, ou d\xE9cris le style que tu veux et Hermes peint une palette et une sc\xE8ne anim\xE9e derri\xE8re tes conversations.",
    canPaint: "Hermes peut peindre des th\xE8mes",
    presetsOnly: "Pr\xE9r\xE9glages uniquement sur ce profil",
    connecting: "Connexion",
    settingsAria: "R\xE9glages d'Aether",
    describe: "D\xE9crire un th\xE8me",
    placeholder: "D\xE9cris un th\xE8me et Hermes le peindra. Une ambiance, un lieu, une palette, une texture...",
    make: "Cr\xE9er",
    noAgent: "La moiti\xE9 agent n'est pas activ\xE9e pour ce profil, donc Hermes ne peut pas encore peindre de nouveaux th\xE8mes. Les pr\xE9r\xE9glages fonctionnent dans tous les cas.",
    ideas: {
      sunset: "un lent coucher de soleil tram\xE9 sur la mer",
      terminal: "mon terminal, mais ambr\xE9 et sous la pluie",
      space: "l'espace profond, des \xE9toiles calmes, bleu cyanotype",
      gold: "feuille d'or sur marbre noir",
      tokyo: "Tokyo sous la pluie la nuit, reflets de n\xE9ons",
      forest: "une for\xEAt calme \xE0 l'aube, demi-teinte douce"
    },
    yours: "Tes th\xE8mes",
    yoursEmpty: "Rien pour l'instant. D\xE9cris un th\xE8me plus haut, dis \xE0 Hermes ce que tu veux dans n'importe quelle conversation, ou change les couleurs d'un pr\xE9r\xE9glage.",
    community: "D'autres cr\xE9ateurs",
    communityNote: "Des th\xE8mes d'autres plugins que tu as install\xE9s. Clique sur l'un d'eux pour l'activer, ou recolore son accent. Ils restent l'\u0153uvre de leurs cr\xE9ateurs : les sc\xE8nes et les styles leur appartiennent.",
    winter: "Hiver",
    presets: "Pr\xE9r\xE9glages",
    turnOff: "D\xE9sactiver le fond",
    motionSettings: "R\xE9glages du mouvement et du pointeur",
    motionNote: "Le mouvement se met en pause quand Hermes est masqu\xE9 et suit le r\xE9glage de r\xE9duction des animations de ton syst\xE8me.",
    applyTitle: "Appliquer {name}",
    customiseAria: "Personnaliser {name}",
    customiseTitle: "Personnaliser les couleurs et la finition",
    deleteAria: "Supprimer {name}",
    switchTo: "Passer \xE0 {name}",
    yourAccent: "Ton accent",
    by: "par {name}",
    byRecoloured: "par {name}, recolor\xE9",
    byRecolouredYou: "par {name}, recolor\xE9 par toi",
    recolourAria: "Recolorer {name}",
    recolourTitle: "Recolorer l'accent",
    pageAria: "Ouvrir la page de {by} pour {plugin}",
    pageTitle: "Page de {by}",
    deleteRecolour: "Supprimer ce recoloriage"
  },
  editor: {
    title: "Personnaliser : {name}",
    desc: "Change n'importe quelle couleur ou la finition. Aether garde le texte lisible sur la sc\xE8ne anim\xE9e et te dit ce qu'il a d\xFB ajuster.",
    needsAgent: "L'enregistrement n\xE9cessite la moiti\xE9 agent d'Aether sur ce profil (Hermes Market ou Capacit\xE9s, puis Plugins, Aether). Tu peux d\xE9j\xE0 essayer des couleurs ; active-la pour enregistrer.",
    checkFailed: "Ces couleurs n'ont pas pu \xEAtre v\xE9rifi\xE9es.",
    saveFailed: "Le th\xE8me n'a pas pu \xEAtre enregistr\xE9.",
    readable: "Lisible tel quel : rien n'a d\xFB \xEAtre ajust\xE9.",
    extras: "Dans ce th\xE8me",
    extraSnow: "Neige et givre",
    extraChatSnow: "Neige sur la zone de saisie",
    extraFrost: "Givre sur la barre lat\xE9rale",
    extraWeather: "M\xE9t\xE9o",
    extraReactions: "R\xE9actions",
    extraReactionsNote: "R\xE9agit \xE0 l'envoi, aux appels d'outils et aux r\xE9ponses",
    extrasNote: "S'applique tout de suite",
    checking: "V\xE9rification de la lisibilit\xE9...",
    name: "Nom",
    rollTitle: "De nouvelles couleurs pour {name} \xE0 partir d'une harmonie, en gardant ses clairs et ses fonc\xE9s",
    roll: "Couleurs au hasard",
    harmonyNote: "Couleurs {harmony} autour de la teinte {hue}.",
    theme: "Th\xE8me",
    background: "Fond",
    accent: "Accent",
    text: "Texte",
    textAuto: "Texte (automatique)",
    scene: "Sc\xE8ne, du calme au lumineux",
    sceneColour: "Couleur de sc\xE8ne {n}",
    addScene: "Ajouter une couleur de sc\xE8ne",
    pick: "{label} : choisir une couleur",
    hue: "{label} : teinte",
    hex: "{label} : valeur hexad\xE9cimale",
    remove: "Retirer {label}",
    reset: "R\xE9initialiser",
    saving: "Enregistrement...",
    update: "Mettre \xE0 jour et appliquer",
    save: "Enregistrer et appliquer",
    custom: "{name} (personnalis\xE9)",
    withFinish: "{name}, {finish}",
    finish: "Finition",
    size: "Taille",
    finishSize: "Taille de la finition",
    pattern: "Motif",
    ditherPattern: "Motif de tramage",
    finishes: {
      none: "Lisse",
      dither: "Tramage",
      halftone: "Demi-teinte",
      ascii: "ASCII",
      braille: "Braille",
      grain: "Grain",
      scanlines: "Lignes de balayage",
      crt: "CRT",
      glitch: "Glitch",
      pixel: "Pixel"
    },
    finishWords: {
      none: "lisse",
      dither: "tram\xE9",
      halftone: "demi-teinte",
      ascii: "ASCII",
      braille: "braille",
      grain: "grain",
      scanlines: "lignes de balayage",
      crt: "CRT",
      glitch: "glitch",
      pixel: "pixel"
    },
    finishNotes: {
      none: "Couleur lisse.",
      dither: "Tramage ordonn\xE9 (Bayer) dans les couleurs de la sc\xE8ne, pixels nets.",
      halftone: "Des points imprim\xE9s dont la taille suit la luminosit\xE9.",
      ascii: "La sc\xE8ne dessin\xE9e en caract\xE8res de texte.",
      grain: "Couleur lisse avec grain de film.",
      braille: "La sc\xE8ne dessin\xE9e en points braille, tram\xE9e.",
      scanlines: "Couleur lisse avec lignes de balayage.",
      crt: "Un vieil \xE9cran : lignes de balayage, masque de phosphore, franges de couleur, verre bomb\xE9.",
      glitch: "Net, avec de br\xE8ves pertes de signal toutes les quelques secondes.",
      pixel: "De gros pixels en mosa\xEFque, sans tramage."
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "Bruit bleu"
    },
    harmonies: {
      analogous: "analogues",
      complementary: "compl\xE9mentaires",
      split: "compl\xE9mentaires adjacentes",
      triadic: "triadiques",
      monochrome: "monochromes"
    },
    hues: {
      pink: "rose",
      red: "rouge",
      orange: "orange",
      gold: "dor\xE9",
      yellow: "jaune",
      green: "vert",
      teal: "bleu canard",
      cyan: "cyan",
      blue: "bleu",
      violet: "violet",
      magenta: "magenta"
    }
  },
  recolour: {
    title: "Recolorer : {name}",
    experimental: "Exp\xE9rimental",
    experimentalTitle: "Recolorer les th\xE8mes d'autres cr\xE9ateurs est exp\xE9rimental",
    desc: "Choisis un nouvel accent pour les boutons, les liens et les surlignages. Tout le reste reste tel que son cr\xE9ateur l'a fait, et le recoloriage est enregistr\xE9 uniquement sur cet ordinateur. Recolorer les th\xE8mes d'autres cr\xE9ateurs est exp\xE9rimental : si quelque chose semble bizarre, supprime le recoloriage pour revenir \xE0 l'original.",
    accents: "Couleurs d'accent",
    any: "N'importe quelle couleur",
    chooseAny: "Choisir n'importe quelle couleur d'accent",
    button: "Bouton",
    link: "Un lien en surbrillance",
    own: "C'est l'accent d'origine de {name}.",
    showing: "La fen\xEAtre derri\xE8re montre {name} avec {colour} comme accent.",
    pickToSee: "Choisis une couleur pour voir {name} avec.",
    save: "Enregistrer et activer",
    swatches: {
      mono: "Mono",
      green: "Vert GitHub",
      cyan: "Cyan cyber",
      blue: "Bleu Nous",
      violet: "Ultraviolet",
      pink: "Rose Barbie",
      red: "Rouge \xE9lectrique",
      orange: "Orange s\xE9curit\xE9"
    }
  },
  agent: {
    applied: "Appliqu\xE9 dans la fen\xEAtre Hermes Desktop qui affiche cette conversation.",
    pending: "Enregistr\xE9. Aucune fen\xEAtre Hermes Desktop n'affiche cette conversation, donc Hermes Desktop l'appliquera la prochaine fois qu'il se connectera \xE0 ce profil.",
    list: "Th\xE8mes Aether (applique avec /aether <name>, ou /aether off) :",
    offChoice: "Revenir au th\xE8me pr\xE9c\xE9dent",
    pick: "Choisis un th\xE8me vivant",
    usage: "Utilisation : /aether <name> | /aether off | /aether list | /aether schedule. Ou demande simplement \xE0 Hermes le style que tu veux.",
    scheduleUsage: "Utilisation : /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "Ouvre cette conversation dans Hermes Desktop pour changer le programme des th\xE8mes.",
    scheduleOpen: "Programme des th\xE8mes ouvert dans les r\xE9glages d'Aether.",
    scheduleOn: "Programme des th\xE8mes activ\xE9.",
    scheduleOff: "Programme des th\xE8mes d\xE9sactiv\xE9.",
    scheduleResume: "Programme des th\xE8mes repris.",
    offLive: "Fond Aether d\xE9sactiv\xE9.",
    offPending: "Hermes Desktop d\xE9sactivera le fond quand il se connectera.",
    unknown: "Aucun th\xE8me Aether nomm\xE9 {name}. Essaie /aether list.",
    themeSet: "Aether : {name}.",
    notes: {
      text: "Texte",
      mutedText: "Texte secondaire",
      accentName: "Accent",
      lightened: "{name} \xE9clairci de {old} \xE0 {new} pour rester lisible sur le fond ({ratio}:1).",
      darkened: "{name} assombri de {old} \xE0 {new} pour rester lisible sur le fond ({ratio}:1).",
      accentLightened: "{name} \xE9clairci de {old} \xE0 {new} pour rester visible sur le fond ({ratio}:1).",
      accentDarkened: "{name} assombri de {old} \xE0 {new} pour rester visible sur le fond ({ratio}:1).",
      backgroundDarker: "Fond assombri de {old} \xE0 {new} : le texte ne peut pas rester lisible sur un ton moyen. Sa teinte est conserv\xE9e.",
      backgroundLighter: "Fond \xE9clairci de {old} \xE0 {new} : le texte ne peut pas rester lisible sur un ton moyen. Sa teinte est conserv\xE9e.",
      glass: "La vitre sur la sc\xE8ne est un peu plus \xE9paisse ({old} \xE0 {new}) pour que le texte reste lisible sur sa partie la plus claire ({ratio}:1).",
      softened: "La sc\xE8ne est trop claire pour garder le texte lisible, donc la vitre est \xE0 son maximum et les couleurs de la sc\xE8ne ont \xE9t\xE9 adoucies de {percent} % vers le fond.",
      presetName: "Enregistr\xE9 sous {name} : {preset} est un pr\xE9r\xE9glage, et les pr\xE9r\xE9glages gardent leur nom.",
      textPicked: "Couleur du texte choisie pour le nouveau fond.",
      calmest: "La couleur la plus calme de la sc\xE8ne correspond maintenant au nouveau fond."
    }
  },
  presets: {
    "aether-olympus": "Un temple au-dessus des nuages, son toit soulev\xE9 par la lumi\xE8re d'un soleil grav\xE9, en bleu Nous et or",
    "aether-cyanotype": "De l'encre bleu Nous pointill\xE9e dans le papier, qui d\xE9rive comme un tirage encore en train de se r\xE9v\xE9ler",
    "aether-aether": "Une aurore en arc au-dessus de sommets enneig\xE9s, refl\xE9t\xE9e dans un lac de montagne immobile",
    "aether-alpenglow": "Des cha\xEEnes qui s'effacent dans un cr\xE9puscule violet, la brume des vall\xE9es d\xE9rivant entre elles",
    "aether-event-horizon": "Un trou noir v\xEAtu de sa propre lumi\xE8re : le disque courb\xE9 en un anneau ardent",
    "aether-earthrise": "L'aube qui se l\xE8ve au bord du monde, les lumi\xE8res des villes sur la face nocturne",
    "aether-selene": "Une pleine lune qui trace un chemin de lumi\xE8re sur une mer calme la nuit",
    "aether-mirage": "Des dunes \xE0 l'heure dor\xE9e, le sable qui s'envole de leurs cr\xEAtes dans le vent",
    "aether-above-the-clouds": "Une mer de nuages aux premi\xE8res lueurs, vue depuis le hublot",
    "aether-after-hours": "Une ville de n\xE9ons sous la pluie, ses fen\xEAtres d\xE9doubl\xE9es dans la rue mouill\xE9e",
    "aether-hanami": "Des branches de cerisier au-dessus de toi et des p\xE9tales qui tombent dans la lumi\xE8re du printemps",
    "aether-helios": "Un soleil ray\xE9 sur une grille sans fin, tram\xE9 comme une vieille borne d'arcade",
    "aether-talaria": "Des ailes d'argent lanc\xE9es \xE0 pleine vitesse sur une mer de nuages, des plumes arrach\xE9es par le vent",
    "aether-styx": "Les contours d'une rivi\xE8re sombre qui d\xE9rivent lentement, Hermes guidant la travers\xE9e",
    "aether-phosphor": "Le terminal ambr\xE9 classique d'Hermes, sous une pluie de caract\xE8res",
    "aether-caduceus-gold": "Des \xE9tincelles qui montent dans l'or et le bronze de la banni\xE8re Hermes, tram\xE9es en pixels",
    "aether-folio": "Des montagnes \xE0 l'encre un bit sur papier, comme une page d'un vieux carnet de terrain",
    "aether-pocket": "Une mer au clair de lune en quatre tons de vert de console portable, en gros pixels et nostalgique",
    "aether-solstice": "La plus longue nuit sur l'Olympe en bleu marine Hermes : de la neige sur le temple, le premier or du soleil qui revient",
    "aether-hestia": "Le feu de la d\xE9esse du foyer dans un \xE2tre de pierre, une lumi\xE8re chaude sur la brique, du givre sur les vitres",
    "aether-boreas": "Le vent du nord sur les montagnes : un blizzard \xE0 l'encre et en bleu p\xE2le sur papier",
    "aether-hyperborea": "La terre au-del\xE0 du vent du nord : une aurore en trois rideaux sur un champ de neige et une cr\xEAte de pins",
    "aether-saturnalia": "La veille de No\xEBl : un sapin illumin\xE9 avec son \xE9toile et ses cadeaux, des toits enneig\xE9s et un tra\xEEneau devant la lune quand tu envoies",
    "aether-kairos": "Minuit sur la cit\xE9 du temple, des feux d'artifice pour le bon moment, pour le r\xE9veillon du Nouvel An",
    "aether-pocket-winter": "De la neige en quatre tons de vert de console portable, des pins et une lune basse",
    "aether-evergreen-folio": "Un bosquet de pins \xE0 l'encre verte douce sur un papier chaud, une cabane \xE0 sa lisi\xE8re, comme un carnet de terrain en hiver"
  }
};

// locales/ja.json
var ja_default = {
  common: {
    on: "\u30AA\u30F3",
    off: "\u30AA\u30D5",
    undo: "\u5143\u306B\u623B\u3059",
    apply: "\u9069\u7528",
    gallery: "\u30AE\u30E3\u30E9\u30EA\u30FC",
    cancel: "\u30AD\u30E3\u30F3\u30BB\u30EB",
    resume: "\u518D\u958B",
    settings: "\u8A2D\u5B9A",
    customise: "\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA",
    onNow: "\u9069\u7528\u4E2D",
    delete: "\u524A\u9664"
  },
  parts: {
    morning: "\u671D",
    evening: "\u5915\u65B9",
    night: "\u591C"
  },
  chip: {
    aria: "Aether \u306E\u30C6\u30FC\u30DE: {name}",
    allSettings: "Aether \u306E\u3059\u3079\u3066\u306E\u8A2D\u5B9A",
    paused: "\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u306F {time} \u307E\u3067\u4E00\u6642\u505C\u6B62\u4E2D",
    next: "{time} \u304B\u3089{part}\u306E\u30C6\u30FC\u30DE"
  },
  notice: {
    isOn: "{name} \u3092\u9069\u7528\u3057\u307E\u3057\u305F",
    motion: "\u52D5\u304D: {mode}",
    inComposer: "\u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u5165\u529B\u6B04\u306B\u5165\u308C\u307E\u3057\u305F\u3002Enter \u3092\u62BC\u3059\u3068 Hermes \u306B\u9001\u4FE1\u3055\u308C\u307E\u3059\u3002"
  },
  appearance: {
    title: "\u30E9\u30A4\u30D6\u30C6\u30FC\u30DE",
    isOn: "{name} \u3092\u9069\u7528\u4E2D\u3002",
    desc: "Aether \u306E\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u30B7\u30FC\u30F3\u3002Hermes \u306B\u81EA\u5206\u3060\u3051\u306E\u30C6\u30FC\u30DE\u3092\u63CF\u3044\u3066\u3082\u3089\u3046\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002",
    open: "\u30AE\u30E3\u30E9\u30EA\u30FC\u3092\u958B\u304F",
    motion: "\u52D5\u304D"
  },
  palette: {
    gallery: "Aether: \u30C6\u30FC\u30DE\u30AE\u30E3\u30E9\u30EA\u30FC\u3092\u958B\u304F",
    off: "Aether: \u80CC\u666F\u3092\u30AA\u30D5\u306B\u3059\u308B",
    motion: "Aether: \u52D5\u304D\u3092\u5207\u308A\u66FF\u3048\u308B(\u30D5\u30EB\u3001\u7A4F\u3084\u304B\u3001\u9759\u6B62)",
    schedule: "Aether: \u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB...",
    resume: "Aether: \u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u518D\u958B",
    describe: "Aether: \u65B0\u3057\u3044\u30C6\u30FC\u30DE\u3092\u8AAC\u660E\u3059\u308B..."
  },
  prompt: {
    make: "Hermes Desktop \u7528\u306E Aether \u30C6\u30FC\u30DE\u3092\u4F5C\u3063\u3066: {want}",
    draft: "Hermes Desktop \u7528\u306E Aether \u30C6\u30FC\u30DE\u3092\u4F5C\u3063\u3066: "
  },
  settings: {
    motion: {
      title: "\u52D5\u304D",
      desc: "\u30D5\u30EB\u306F\u4E0B\u306E\u753B\u8CEA\u3067\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u3057\u307E\u3059\u3002\u7A4F\u3084\u304B\u306F\u3086\u3063\u304F\u308A\u8EFD\u3081\u306B\u52D5\u304D\u307E\u3059\u3002\u9759\u6B62\u306F 1 \u30D5\u30EC\u30FC\u30E0\u3060\u3051\u63CF\u3044\u3066\u6B62\u307E\u308A\u307E\u3059\u3002",
      full: "\u30D5\u30EB",
      calm: "\u7A4F\u3084\u304B",
      still: "\u9759\u6B62"
    },
    living: {
      title: "\u30E9\u30A4\u30D6\u30B7\u30FC\u30F3",
      desc: "\u30AA\u30D5\u306F\u30B7\u30FC\u30F3\u3092\u305D\u306E\u307E\u307E\u306B\u3057\u307E\u3059\u3002\u30A2\u30F3\u30D3\u30A8\u30F3\u30C8\u306F\u5929\u6C17\u3092\u52A0\u3048\u3001\u6642\u8A08\u306B\u5408\u308F\u305B\u3066\u5909\u308F\u308A\u307E\u3059\u3002\u30EA\u30A2\u30AF\u30C6\u30A3\u30D6\u306F Hermes \u306E\u52D5\u304D\u306B\u3082\u53CD\u5FDC\u3057\u307E\u3059\u3002\u9001\u4FE1\u3059\u308B\u3068\u98A8\u304C\u5439\u304D\u3001\u8003\u3048\u3066\u3044\u308B\u9593\u306F\u9AD8\u307E\u308A\u3001\u8FD4\u4FE1\u304C\u5C4A\u304F\u3068\u5149\u308A\u307E\u3059\u3002",
      off: "\u30AA\u30D5",
      ambient: "\u30A2\u30F3\u30D3\u30A8\u30F3\u30C8",
      reactive: "\u30EA\u30A2\u30AF\u30C6\u30A3\u30D6"
    },
    touches: {
      label: "\u30A2\u30D7\u30EA\u306B\u96EA\u3068\u971C",
      desc: "\u5BFE\u5FDC\u3059\u308B\u30C6\u30FC\u30DE\u3067\u306F\u3001\u5165\u529B\u6B04\u306B\u96EA\u304C\u7A4D\u3082\u308A\u3001\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u30AC\u30E9\u30B9\u306B\u971C\u304C\u4ED8\u304D\u3001\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u4E0B\u306B\u3064\u3089\u3089\u304C\u4E0B\u304C\u308A\u307E\u3059\u3002\u96EA\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u843D\u3068\u305B\u3066\u3001\u306A\u305E\u308B\u3068\u6255\u3048\u307E\u3059\u3002"
    },
    chatSnow: {
      label: "\u3069\u306E\u30C6\u30FC\u30DE\u3067\u3082\u5165\u529B\u6B04\u306B\u96EA",
      desc: "\u3069\u306E\u30C6\u30FC\u30DE\u3092\u4F7F\u3063\u3066\u3044\u3066\u3082\u3001\u5165\u529B\u6B04\u306B\u96EA\u304C\u964D\u3063\u3066\u7A4D\u3082\u308A\u307E\u3059\u3002\u30C6\u30FC\u30DE\u3054\u3068\u306B\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA\u304B\u3089\u30AA\u30D5\u306B\u3067\u304D\u307E\u3059\u3002"
    },
    frostAll: {
      label: "\u3069\u306E\u30C6\u30FC\u30DE\u3067\u3082\u30B5\u30A4\u30C9\u30D0\u30FC\u306B\u971C",
      desc: "\u3069\u306E\u30C6\u30FC\u30DE\u3092\u4F7F\u3063\u3066\u3044\u3066\u3082\u3001\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u30AC\u30E9\u30B9\u306B\u971C\u304C\u4ED8\u304D\u3001\u30DD\u30A4\u30F3\u30BF\u30FC\u3067\u306A\u305E\u308B\u3068\u6255\u3048\u307E\u3059\u3002\u30C6\u30FC\u30DE\u3054\u3068\u306B\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA\u304B\u3089\u30AA\u30D5\u306B\u3067\u304D\u307E\u3059\u3002"
    },
    seasonal: {
      label: "\u5B63\u7BC0\u306E\u5929\u6C17",
      desc: "12 \u6708\u304B\u3089 2 \u6708\u307E\u3067\u3001\u5408\u3046\u30B7\u30FC\u30F3\u3067\u306F\u96EA\u306E\u65E5\u304C\u3042\u308A\u307E\u3059\u3002"
    },
    strength: {
      title: "\u30B7\u30FC\u30F3\u306E\u5F37\u3055",
      desc: "\u30D0\u30E9\u30F3\u30B9\u306F\u5404\u30C6\u30FC\u30DE\u306E\u6587\u5B57\u306E\u30B3\u30F3\u30C8\u30E9\u30B9\u30C8\u3092\u4FDD\u8A3C\u3057\u307E\u3059\u3002\u30D3\u30D3\u30C3\u30C9\u306F\u30B7\u30FC\u30F3\u3092\u3088\u308A\u591A\u304F\u898B\u305B\u308B\u305F\u3081\u3001\u6708\u3084\u592A\u967D\u306A\u3069\u6700\u3082\u660E\u308B\u3044\u90E8\u5206\u306E\u4E0A\u306E\u6587\u5B57\u306F\u8AAD\u307F\u306B\u304F\u304F\u306A\u308B\u3053\u3068\u304C\u3042\u308A\u307E\u3059\u3002\u7A4F\u3084\u304B\u306F\u9577\u304F\u8AAD\u3080\u306E\u306B\u5411\u3044\u3066\u3044\u307E\u3059\u3002",
      calm: "\u7A4F\u3084\u304B",
      balanced: "\u30D0\u30E9\u30F3\u30B9",
      vivid: "\u30D3\u30D3\u30C3\u30C9"
    },
    glass: {
      label: "\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u5F8C\u308D\u3092\u3059\u308A\u30AC\u30E9\u30B9\u306B",
      desc: "\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u5F8C\u308D\u306E\u30B7\u30FC\u30F3\u3092\u3059\u308A\u30AC\u30E9\u30B9\u306B\u3057\u3066\u3001\u660E\u308B\u3044\u30C6\u30FC\u30DE\u3067\u3082\u6587\u5B57\u3092\u8AAD\u307F\u3084\u3059\u304F\u3057\u307E\u3059\u3002\u30B7\u30FC\u30F3\u306E\u5F37\u3055\u306B\u5408\u308F\u305B\u3066\u3001\u7A4F\u3084\u304B\u3067\u306F\u539A\u304F\u3001\u30D3\u30D3\u30C3\u30C9\u3067\u306F\u8584\u304F\u306A\u308A\u307E\u3059\u3002"
    },
    glassTint: {
      label: "\u30AC\u30E9\u30B9\u306E\u8272\u5473",
      desc: "\u30AC\u30E9\u30B9\u306B\u4E57\u305B\u308B\u30C6\u30FC\u30DE\u306E\u8272\u306E\u91CF\u3067\u3059\u3002\u5C11\u306A\u3044\u307B\u3069\u80CC\u666F\u306E\u666F\u8272\u304C\u900F\u3051\u3066\u898B\u3048\u307E\u3059\u3002"
    },
    glassBlur: {
      label: "\u30AC\u30E9\u30B9\u306E\u307C\u304B\u3057",
      desc: "\u30AC\u30E9\u30B9\u306E\u5965\u306E\u666F\u8272\u3092\u3069\u308C\u3060\u3051\u67D4\u3089\u304B\u304F\u307C\u304B\u3059\u304B\u3067\u3059\u3002"
    },
    glassShine: {
      label: "\u30AC\u30E9\u30B9\u306E\u8F1D\u304D",
      desc: "\u30AC\u30E9\u30B9\u306B\u5F53\u305F\u308B\u5149\u3067\u3059\u3002\u7E01\u3001\u3064\u3084\u3001\u30DD\u30A4\u30F3\u30BF\u30FC\u306B\u3064\u3044\u3066\u304F\u308B\u5149\u3002"
    },
    reduced: {
      label: "\u30B7\u30B9\u30C6\u30E0\u306E\u300C\u8996\u5DEE\u52B9\u679C\u3092\u6E1B\u3089\u3059\u300D\u306B\u5F93\u3046",
      on: "\u30B7\u30B9\u30C6\u30E0\u304C\u52D5\u304D\u3092\u6E1B\u3089\u3059\u3088\u3046\u6C42\u3081\u3066\u3044\u308B\u305F\u3081\u3001\u30B7\u30FC\u30F3\u306F\u9759\u6B62\u3057\u3066\u3044\u307E\u3059\u3002",
      off: "\u30B7\u30B9\u30C6\u30E0\u304C\u52D5\u304D\u3092\u6E1B\u3089\u3059\u3088\u3046\u6C42\u3081\u305F\u3068\u304D\u306B\u30B7\u30FC\u30F3\u3092\u6B62\u3081\u307E\u3059\u3002"
    },
    pause: {
      label: "Hermes \u304C\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u306E\u3068\u304D\u306F\u4E00\u6642\u505C\u6B62",
      desc: "Hermes \u304C\u975E\u8868\u793A\u307E\u305F\u306F\u6700\u5C0F\u5316\u3055\u308C\u3066\u3044\u308B\u9593\u3001\u30B7\u30FC\u30F3\u306F\u5E38\u306B\u4F11\u307F\u307E\u3059\u3002\u3053\u308C\u3092\u30AA\u30F3\u306B\u3059\u308B\u3068\u3001\u307B\u304B\u306E\u30A2\u30D7\u30EA\u3092\u4F7F\u3063\u3066\u3044\u308B\u9593\u3082\u4E00\u6642\u505C\u6B62\u3057\u307E\u3059\u3002"
    },
    pointer: {
      title: "\u30DD\u30A4\u30F3\u30BF\u30FC\u3078\u306E\u53CD\u5FDC",
      desc: "\u30DD\u30A4\u30F3\u30BF\u30FC\u3092\u52D5\u304B\u3057\u3066\u3044\u308B\u9593\u306E\u30B7\u30FC\u30F3\u306E\u53CD\u5FDC\u3068\u3001\u8AAD\u3080\u305F\u3081\u306B\u6B62\u307E\u3063\u305F\u3068\u304D\u306E\u843D\u3061\u7740\u304D\u65B9\u3067\u3059\u3002\u81EA\u52D5\u3067\u306F\u30B7\u30FC\u30F3\u3054\u3068\u306B\u9078\u3070\u308C\u307E\u3059: {modes}\u3002\u30AA\u30D5\u306F\u30B7\u30FC\u30F3\u3092\u52D5\u304B\u3057\u307E\u305B\u3093\u3002",
      mode: "{name}({note})",
      auto: "\u81EA\u52D5",
      off: "\u30AA\u30D5",
      lens: "\u30EC\u30F3\u30BA",
      ripples: "\u6CE2\u7D0B",
      well: "\u91CD\u529B",
      repel: "\u53CD\u767A",
      wind: "\u98A8",
      lensNote: "\u30B7\u30FC\u30F3\u304C\u30AC\u30E9\u30B9\u306E\u3088\u3046\u306B\u30DD\u30A4\u30F3\u30BF\u30FC\u306E\u5468\u308A\u3067\u66F2\u304C\u308B",
      ripplesNote: "\u30DD\u30A4\u30F3\u30BF\u30FC\u306E\u5F8C\u306B\u822A\u8DE1\u304C\u7D9A\u304D\u3001\u30AF\u30EA\u30C3\u30AF\u3067\u6CE2\u7D0B\u304C\u5E83\u304C\u308B",
      wellNote: "\u30B7\u30FC\u30F3\u304C\u5F15\u304D\u5BC4\u305B\u3089\u308C\u3001\u30DD\u30A4\u30F3\u30BF\u30FC\u306B\u5411\u304B\u3063\u3066\u6E26\u3092\u5DFB\u304F",
      repelNote: "\u30DD\u30A4\u30F3\u30BF\u30FC\u304C\u30B7\u30FC\u30F3\u3092\u62BC\u3057\u306E\u3051\u3001\u30AF\u30EA\u30C3\u30AF\u3067\u885D\u6483\u6CE2\u304C\u51FA\u308B",
      windNote: "\u30DD\u30A4\u30F3\u30BF\u30FC\u3092\u52D5\u304B\u3059\u3068\u30B7\u30FC\u30F3\u304C\u6D41\u3055\u308C\u308B"
    },
    quality: {
      title: "\u753B\u8CEA",
      desc: "\u306A\u3081\u3089\u304B\u306A\u30B7\u30FC\u30F3\u306E\u30D5\u30EC\u30FC\u30E0\u30EC\u30FC\u30C8\u3068\u89E3\u50CF\u5EA6\u3067\u3059\u3002\u30C7\u30A3\u30B6\u3084\u30D4\u30AF\u30BB\u30EB\u306E\u30B7\u30FC\u30F3\u306F\u3069\u306E\u8A2D\u5B9A\u3067\u3082\u304F\u3063\u304D\u308A\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
      battery: "\u7701\u96FB\u529B",
      balanced: "\u30D0\u30E9\u30F3\u30B9",
      high: "\u9AD8"
    },
    toast: {
      label: "\u30C6\u30FC\u30DE\u306E\u5909\u66F4\u3092\u901A\u77E5",
      desc: "Hermes \u3084 /aether \u304C\u30C6\u30FC\u30DE\u3092\u5909\u3048\u305F\u3068\u304D\u306B\u3001\u5143\u306B\u623B\u3059\u30DC\u30BF\u30F3\u4ED8\u304D\u306E\u77ED\u3044\u901A\u77E5\u3092\u8868\u793A\u3057\u307E\u3059\u3002"
    },
    gallery: {
      title: "\u30C6\u30FC\u30DE\u30AE\u30E3\u30E9\u30EA\u30FC",
      desc: "\u30D7\u30EA\u30BB\u30C3\u30C8\u3001Hermes \u304C\u4F5C\u3063\u305F\u30C6\u30FC\u30DE\u3001\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u6E08\u307F\u306E\u307B\u304B\u306E\u4F5C\u8005\u306E\u30C6\u30FC\u30DE\u3001\u65B0\u3057\u3044\u30C6\u30FC\u30DE\u3092\u8AAC\u660E\u3059\u308B\u5165\u529B\u6B04\u304C\u3042\u308A\u307E\u3059\u3002",
      open: "\u30AE\u30E3\u30E9\u30EA\u30FC\u3092\u958B\u304F"
    },
    section: {
      look: "\u5916\u89B3",
      speed: "\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9",
      more: "\u305D\u306E\u4ED6"
    }
  },
  schedule: {
    toggle: "\u6642\u9593\u5E2F\u3067\u30C6\u30FC\u30DE\u3092\u5207\u308A\u66FF\u3048\u308B",
    toggleDesc: "\u3042\u306A\u305F\u306E\u30BF\u30A4\u30E0\u30BE\u30FC\u30F3\u3067\u3001\u4E00\u65E5\u306E\u4E2D\u3067\u81EA\u52D5\u7684\u306B\u30C6\u30FC\u30DE\u3092\u5207\u308A\u66FF\u3048\u307E\u3059\u3002\u9032\u884C\u4E2D\u306E\u8FD4\u4FE1\u304C\u7D42\u308F\u3063\u3066\u304B\u3089\u3001\u30B7\u30FC\u30F3\u304C\u6B21\u306E\u30B7\u30FC\u30F3\u3078\u6EB6\u3051\u8FBC\u307F\u307E\u3059\u3002\u81EA\u5206\u3067\u30C6\u30FC\u30DE\u3092\u9078\u3076\u3068\u3001\u6B21\u306E\u5207\u308A\u66FF\u3048\u307E\u3067\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u306F\u4E00\u6642\u505C\u6B62\u3057\u307E\u3059\u3002",
    two: "\u663C\u3068\u591C",
    three: "\u671D\u3001\u5915\u65B9\u3001\u591C",
    parts: "\u6642\u9593\u5E2F",
    partsDesc: "\u6642\u9593\u5E2F\u3092 2 \u3064\u304B 3 \u3064\u306B\u5206\u3051\u307E\u3059\u3002",
    keep: "\u73FE\u5728\u306E\u30C6\u30FC\u30DE\u306E\u307E\u307E",
    computer: "\u3053\u306E\u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC",
    computerZone: "\u3053\u306E\u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC({zone})",
    paused: "{name} \u3092\u9078\u3093\u3060\u305F\u3081\u4E00\u6642\u505C\u6B62\u4E2D\u3067\u3059\u3002{time} \u306B\u518D\u958B\u3057\u307E\u3059\u3002",
    until: "{part}: {time} \u307E\u3067 {name}\u3002",
    keeps: "{part}: {time} \u307E\u3067\u4ECA\u306E\u30C6\u30FC\u30DE\u306E\u307E\u307E\u3067\u3059\u3002",
    resumeNow: "\u4ECA\u3059\u3050\u518D\u958B",
    startsAt: "{part}\u306E\u958B\u59CB\u6642\u523B",
    hours: "\u6642",
    minutes: "\u5206",
    themeOf: "{part}\u306E\u30C6\u30FC\u30DE",
    slot: "{part}: {name}",
    zone: "\u30BF\u30A4\u30E0\u30BE\u30FC\u30F3",
    zoneDesc: "\u30BF\u30A4\u30E0\u30BE\u30FC\u30F3\u3092\u9078\u3070\u306A\u3044\u5834\u5408\u306F\u3001\u3053\u306E\u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC\u306E\u6642\u8A08\u306B\u5F93\u3044\u307E\u3059\u3002"
  },
  gallery: {
    sub: "Hermes \u306E\u305F\u3081\u306E\u30E9\u30A4\u30D6\u30C6\u30FC\u30DE\u3002\u597D\u304D\u306A\u3082\u306E\u3092\u9078\u3076\u304B\u3001\u6B32\u3057\u3044\u96F0\u56F2\u6C17\u3092\u4F1D\u3048\u308B\u3068\u3001Hermes \u304C\u30C1\u30E3\u30C3\u30C8\u306E\u5F8C\u308D\u306B\u30D1\u30EC\u30C3\u30C8\u3068\u52D5\u304F\u30B7\u30FC\u30F3\u3092\u63CF\u304D\u307E\u3059\u3002",
    canPaint: "Hermes \u306F\u30C6\u30FC\u30DE\u3092\u63CF\u3051\u307E\u3059",
    presetsOnly: "\u3053\u306E\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3067\u306F\u30D7\u30EA\u30BB\u30C3\u30C8\u306E\u307F",
    connecting: "\u63A5\u7D9A\u4E2D",
    settingsAria: "Aether \u306E\u8A2D\u5B9A",
    describe: "\u30C6\u30FC\u30DE\u3092\u8AAC\u660E",
    placeholder: "\u30C6\u30FC\u30DE\u3092\u8AAC\u660E\u3059\u308B\u3068 Hermes \u304C\u63CF\u304D\u307E\u3059\u3002\u96F0\u56F2\u6C17\u3001\u5834\u6240\u3001\u30D1\u30EC\u30C3\u30C8\u3001\u8CEA\u611F...",
    make: "\u4F5C\u308B",
    noAgent: "\u3053\u306E\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3067\u306F\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u5074\u304C\u6709\u52B9\u306B\u306A\u3063\u3066\u3044\u306A\u3044\u305F\u3081\u3001Hermes \u306F\u307E\u3060\u65B0\u3057\u3044\u30C6\u30FC\u30DE\u3092\u63CF\u3051\u307E\u305B\u3093\u3002\u30D7\u30EA\u30BB\u30C3\u30C8\u306F\u3069\u3061\u3089\u3067\u3082\u4F7F\u3048\u307E\u3059\u3002",
    ideas: {
      sunset: "\u6D77\u306B\u6C88\u3080\u3086\u3063\u304F\u308A\u3068\u3057\u305F\u30C7\u30A3\u30B6\u306E\u5915\u65E5",
      terminal: "\u7425\u73C0\u8272\u3067\u96E8\u304C\u964D\u308B\u30BF\u30FC\u30DF\u30CA\u30EB",
      space: "\u6DF1\u5B87\u5B99\u3001\u9759\u304B\u306A\u661F\u3001\u30B5\u30A4\u30A2\u30CE\u30BF\u30A4\u30D7\u306E\u9752",
      gold: "\u9ED2\u5927\u7406\u77F3\u306B\u91D1\u7B94",
      tokyo: "\u96E8\u306E\u591C\u306E\u6771\u4EAC\u3001\u30CD\u30AA\u30F3\u306E\u6620\u308A\u8FBC\u307F",
      forest: "\u591C\u660E\u3051\u306E\u9759\u304B\u306A\u68EE\u3001\u3084\u308F\u3089\u304B\u306A\u7DB2\u70B9"
    },
    yours: "\u3042\u306A\u305F\u306E\u30C6\u30FC\u30DE",
    yoursEmpty: "\u307E\u3060\u3042\u308A\u307E\u305B\u3093\u3002\u4E0A\u3067\u30C6\u30FC\u30DE\u3092\u8AAC\u660E\u3059\u308B\u304B\u3001\u3069\u306E\u30C1\u30E3\u30C3\u30C8\u3067\u3082 Hermes \u306B\u5E0C\u671B\u3092\u4F1D\u3048\u308B\u304B\u3001\u30D7\u30EA\u30BB\u30C3\u30C8\u306E\u8272\u3092\u5909\u3048\u3066\u307F\u3066\u304F\u3060\u3055\u3044\u3002",
    community: "\u307B\u304B\u306E\u4F5C\u8005\u304B\u3089",
    communityNote: "\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u6E08\u307F\u306E\u307B\u304B\u306E\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u30C6\u30FC\u30DE\u3067\u3059\u3002\u30AF\u30EA\u30C3\u30AF\u3067\u5207\u308A\u66FF\u3048\u305F\u308A\u3001\u30A2\u30AF\u30BB\u30F3\u30C8\u306E\u8272\u3092\u5909\u3048\u305F\u308A\u3067\u304D\u307E\u3059\u3002\u30C6\u30FC\u30DE\u306F\u4F5C\u8005\u306E\u4F5C\u54C1\u3067\u3042\u308A\u3001\u30B7\u30FC\u30F3\u3068\u30B9\u30BF\u30A4\u30EB\u306F\u4F5C\u8005\u306E\u3082\u306E\u3067\u3059\u3002",
    winter: "\u51AC",
    presets: "\u30D7\u30EA\u30BB\u30C3\u30C8",
    turnOff: "\u80CC\u666F\u3092\u30AA\u30D5\u306B\u3059\u308B",
    motionSettings: "\u52D5\u304D\u3068\u30DD\u30A4\u30F3\u30BF\u30FC\u306E\u8A2D\u5B9A",
    motionNote: "Hermes \u304C\u975E\u8868\u793A\u306E\u9593\u306F\u52D5\u304D\u304C\u6B62\u307E\u308A\u3001\u30B7\u30B9\u30C6\u30E0\u306E\u300C\u8996\u5DEE\u52B9\u679C\u3092\u6E1B\u3089\u3059\u300D\u8A2D\u5B9A\u306B\u5F93\u3044\u307E\u3059\u3002",
    applyTitle: "{name} \u3092\u9069\u7528",
    customiseAria: "{name} \u3092\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA",
    customiseTitle: "\u8272\u3068\u4ED5\u4E0A\u3052\u3092\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA",
    deleteAria: "{name} \u3092\u524A\u9664",
    switchTo: "{name} \u306B\u5207\u308A\u66FF\u3048",
    yourAccent: "\u3042\u306A\u305F\u306E\u30A2\u30AF\u30BB\u30F3\u30C8",
    by: "\u4F5C\u8005: {name}",
    byRecoloured: "\u4F5C\u8005: {name}\u3001\u8272\u5909\u66F4\u6E08\u307F",
    byRecolouredYou: "\u4F5C\u8005: {name}\u3001\u3042\u306A\u305F\u304C\u8272\u3092\u5909\u66F4",
    recolourAria: "{name} \u306E\u8272\u3092\u5909\u3048\u308B",
    recolourTitle: "\u30A2\u30AF\u30BB\u30F3\u30C8\u306E\u8272\u3092\u5909\u3048\u308B",
    pageAria: "{plugin} \u306E {by} \u306E\u30DA\u30FC\u30B8\u3092\u958B\u304F",
    pageTitle: "{by} \u306E\u30DA\u30FC\u30B8",
    deleteRecolour: "\u3053\u306E\u8272\u5909\u66F4\u3092\u524A\u9664"
  },
  editor: {
    title: "\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA: {name}",
    desc: "\u3069\u306E\u8272\u3082\u4ED5\u4E0A\u3052\u3082\u5909\u3048\u3089\u308C\u307E\u3059\u3002Aether \u306F\u52D5\u304F\u30B7\u30FC\u30F3\u306E\u4E0A\u3067\u3082\u6587\u5B57\u3092\u8AAD\u307F\u3084\u3059\u304F\u4FDD\u3061\u3001\u8ABF\u6574\u3057\u305F\u5185\u5BB9\u3092\u77E5\u3089\u305B\u307E\u3059\u3002",
    needsAgent: "\u4FDD\u5B58\u3059\u308B\u306B\u306F\u3001\u3053\u306E\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3067 Aether \u306E\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u5074\u304C\u5FC5\u8981\u3067\u3059(Hermes Market \u307E\u305F\u306F\u6A5F\u80FD\u3001\u30D7\u30E9\u30B0\u30A4\u30F3\u3001Aether \u306E\u9806)\u3002\u8272\u306F\u4ECA\u3059\u3050\u8A66\u305B\u307E\u3059\u3002\u4FDD\u5B58\u3059\u308B\u306B\u306F\u30AA\u30F3\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    checkFailed: "\u3053\u308C\u3089\u306E\u8272\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    saveFailed: "\u30C6\u30FC\u30DE\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    readable: "\u3053\u306E\u307E\u307E\u3067\u8AAD\u307F\u3084\u3059\u3044\u3067\u3059\u3002\u8ABF\u6574\u306F\u4E0D\u8981\u3067\u3057\u305F\u3002",
    extras: "\u3053\u306E\u30C6\u30FC\u30DE\u3067",
    extraSnow: "\u96EA\u3068\u971C",
    extraChatSnow: "\u5165\u529B\u6B04\u306B\u96EA",
    extraFrost: "\u30B5\u30A4\u30C9\u30D0\u30FC\u306B\u971C",
    extraWeather: "\u5929\u6C17",
    extraReactions: "\u30EA\u30A2\u30AF\u30B7\u30E7\u30F3",
    extraReactionsNote: "\u9001\u4FE1\u3001\u30C4\u30FC\u30EB\u547C\u3073\u51FA\u3057\u3001\u8FD4\u4FE1\u306B\u53CD\u5FDC\u3059\u308B",
    extrasNote: "\u3059\u3050\u306B\u53CD\u6620",
    checking: "\u8AAD\u307F\u3084\u3059\u3055\u3092\u78BA\u8A8D\u3057\u3066\u3044\u307E\u3059...",
    name: "\u540D\u524D",
    rollTitle: "{name} \u306E\u660E\u6697\u3092\u4FDD\u3063\u305F\u307E\u307E\u30011 \u3064\u306E\u914D\u8272\u304B\u3089\u65B0\u3057\u3044\u8272\u3092\u4F5C\u308A\u307E\u3059",
    roll: "\u8272\u3092\u30E9\u30F3\u30C0\u30E0\u306B",
    harmonyNote: "{hue}\u3092\u4E2D\u5FC3\u306B\u3057\u305F{harmony}\u306E\u914D\u8272\u3002",
    theme: "\u30C6\u30FC\u30DE",
    background: "\u80CC\u666F",
    accent: "\u30A2\u30AF\u30BB\u30F3\u30C8",
    text: "\u6587\u5B57",
    textAuto: "\u6587\u5B57(\u81EA\u52D5)",
    scene: "\u30B7\u30FC\u30F3\u3001\u7A4F\u3084\u304B\u304B\u3089\u660E\u308B\u304F",
    sceneColour: "\u30B7\u30FC\u30F3\u306E\u8272 {n}",
    addScene: "\u30B7\u30FC\u30F3\u306E\u8272\u3092\u8FFD\u52A0",
    pick: "{label}: \u8272\u3092\u9078\u3076",
    hue: "{label}: \u8272\u76F8",
    hex: "{label}: 16 \u9032\u5024",
    remove: "{label}\u3092\u524A\u9664",
    reset: "\u30EA\u30BB\u30C3\u30C8",
    saving: "\u4FDD\u5B58\u4E2D...",
    update: "\u66F4\u65B0\u3057\u3066\u9069\u7528",
    save: "\u4FDD\u5B58\u3057\u3066\u9069\u7528",
    custom: "{name}(\u30AB\u30B9\u30BF\u30E0)",
    withFinish: "{name}\u3001{finish}",
    finish: "\u4ED5\u4E0A\u3052",
    size: "\u30B5\u30A4\u30BA",
    finishSize: "\u4ED5\u4E0A\u3052\u306E\u30B5\u30A4\u30BA",
    pattern: "\u30D1\u30BF\u30FC\u30F3",
    ditherPattern: "\u30C7\u30A3\u30B6\u306E\u30D1\u30BF\u30FC\u30F3",
    finishes: {
      none: "\u306A\u3081\u3089\u304B",
      dither: "\u30C7\u30A3\u30B6",
      halftone: "\u7DB2\u70B9",
      ascii: "ASCII",
      braille: "\u70B9\u5B57",
      grain: "\u7C92\u5B50",
      scanlines: "\u8D70\u67FB\u7DDA",
      crt: "CRT",
      glitch: "\u30B0\u30EA\u30C3\u30C1",
      pixel: "\u30D4\u30AF\u30BB\u30EB"
    },
    finishWords: {
      none: "\u306A\u3081\u3089\u304B",
      dither: "\u30C7\u30A3\u30B6",
      halftone: "\u7DB2\u70B9",
      ascii: "ASCII",
      braille: "\u70B9\u5B57",
      grain: "\u7C92\u5B50",
      scanlines: "\u8D70\u67FB\u7DDA",
      crt: "CRT",
      glitch: "\u30B0\u30EA\u30C3\u30C1",
      pixel: "\u30D4\u30AF\u30BB\u30EB"
    },
    finishNotes: {
      none: "\u306A\u3081\u3089\u304B\u306A\u8272\u3002",
      dither: "\u30B7\u30FC\u30F3\u306E\u8272\u3067\u7D44\u7E54\u7684(Bayer)\u30C7\u30A3\u30B6\u3001\u304F\u3063\u304D\u308A\u3057\u305F\u30D4\u30AF\u30BB\u30EB\u3002",
      halftone: "\u660E\u308B\u3055\u3067\u5927\u304D\u3055\u304C\u5909\u308F\u308B\u5370\u5237\u306E\u7DB2\u70B9\u3002",
      ascii: "\u6587\u5B57\u3067\u63CF\u3044\u305F\u30B7\u30FC\u30F3\u3002",
      grain: "\u30D5\u30A3\u30EB\u30E0\u306E\u7C92\u5B50\u304C\u4E57\u3063\u305F\u306A\u3081\u3089\u304B\u306A\u8272\u3002",
      braille: "\u70B9\u5B57\u306E\u70B9\u3067\u63CF\u3044\u305F\u30B7\u30FC\u30F3\u3001\u30C7\u30A3\u30B6\u4ED8\u304D\u3002",
      scanlines: "\u8D70\u67FB\u7DDA\u306E\u5165\u3063\u305F\u306A\u3081\u3089\u304B\u306A\u8272\u3002",
      crt: "\u53E4\u3044\u30E2\u30CB\u30BF\u30FC: \u8D70\u67FB\u7DDA\u3001\u86CD\u5149\u4F53\u30DE\u30B9\u30AF\u3001\u8272\u306B\u3058\u307F\u3001\u66F2\u9762\u30AC\u30E9\u30B9\u3002",
      glitch: "\u304D\u308C\u3044\u306A\u753B\u9762\u306B\u3001\u6570\u79D2\u3054\u3068\u306B\u77ED\u3044\u4FE1\u53F7\u306E\u4E71\u308C\u3002",
      pixel: "\u30C7\u30A3\u30B6\u306A\u3057\u306E\u5927\u304D\u306A\u30E2\u30B6\u30A4\u30AF\u306E\u30D4\u30AF\u30BB\u30EB\u3002"
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "\u30D6\u30EB\u30FC\u30CE\u30A4\u30BA"
    },
    harmonies: {
      analogous: "\u985E\u4F3C\u8272",
      complementary: "\u88DC\u8272",
      split: "\u5206\u88C2\u88DC\u8272",
      triadic: "\u30C8\u30E9\u30A4\u30A2\u30C9",
      monochrome: "\u5358\u8272"
    },
    hues: {
      pink: "\u30D4\u30F3\u30AF",
      red: "\u8D64",
      orange: "\u30AA\u30EC\u30F3\u30B8",
      gold: "\u91D1\u8272",
      yellow: "\u9EC4\u8272",
      green: "\u7DD1",
      teal: "\u30C6\u30A3\u30FC\u30EB",
      cyan: "\u30B7\u30A2\u30F3",
      blue: "\u9752",
      violet: "\u7D2B",
      magenta: "\u30DE\u30BC\u30F3\u30BF"
    }
  },
  recolour: {
    title: "\u8272\u3092\u5909\u3048\u308B: {name}",
    experimental: "\u8A66\u9A13\u7684",
    experimentalTitle: "\u307B\u304B\u306E\u4F5C\u8005\u306E\u30C6\u30FC\u30DE\u306E\u8272\u5909\u66F4\u306F\u8A66\u9A13\u7684\u306A\u6A5F\u80FD\u3067\u3059",
    desc: "\u30DC\u30BF\u30F3\u3001\u30EA\u30F3\u30AF\u3001\u30CF\u30A4\u30E9\u30A4\u30C8\u306E\u65B0\u3057\u3044\u30A2\u30AF\u30BB\u30F3\u30C8\u3092\u9078\u3073\u307E\u3059\u3002\u305D\u308C\u4EE5\u5916\u306F\u4F5C\u8005\u304C\u4F5C\u3063\u305F\u307E\u307E\u3067\u3001\u8272\u5909\u66F4\u306F\u3053\u306E\u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC\u306B\u3060\u3051\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002\u307B\u304B\u306E\u4F5C\u8005\u306E\u30C6\u30FC\u30DE\u306E\u8272\u5909\u66F4\u306F\u8A66\u9A13\u7684\u306A\u6A5F\u80FD\u3067\u3059\u3002\u304A\u304B\u3057\u304F\u898B\u3048\u308B\u3068\u304D\u306F\u3001\u8272\u5909\u66F4\u3092\u524A\u9664\u3059\u308B\u3068\u5143\u306B\u623B\u308A\u307E\u3059\u3002",
    accents: "\u30A2\u30AF\u30BB\u30F3\u30C8\u30AB\u30E9\u30FC",
    any: "\u4EFB\u610F\u306E\u8272",
    chooseAny: "\u4EFB\u610F\u306E\u30A2\u30AF\u30BB\u30F3\u30C8\u30AB\u30E9\u30FC\u3092\u9078\u3076",
    button: "\u30DC\u30BF\u30F3",
    link: "\u30CF\u30A4\u30E9\u30A4\u30C8\u3055\u308C\u305F\u30EA\u30F3\u30AF",
    own: "\u3053\u308C\u306F {name} \u672C\u6765\u306E\u30A2\u30AF\u30BB\u30F3\u30C8\u3067\u3059\u3002",
    showing: "\u5F8C\u308D\u306E\u30A6\u30A3\u30F3\u30C9\u30A6\u306B\u3001\u30A2\u30AF\u30BB\u30F3\u30C8\u3092{colour}\u306B\u3057\u305F {name} \u304C\u8868\u793A\u3055\u308C\u3066\u3044\u307E\u3059\u3002",
    pickToSee: "\u8272\u3092\u9078\u3076\u3068\u3001\u305D\u306E\u8272\u306E {name} \u304C\u898B\u3089\u308C\u307E\u3059\u3002",
    save: "\u4FDD\u5B58\u3057\u3066\u5207\u308A\u66FF\u3048",
    swatches: {
      mono: "\u30E2\u30CE",
      green: "GitHub \u30B0\u30EA\u30FC\u30F3",
      cyan: "\u30B5\u30A4\u30D0\u30FC\u30B7\u30A2\u30F3",
      blue: "Nous \u30D6\u30EB\u30FC",
      violet: "\u30A6\u30EB\u30C8\u30E9\u30D0\u30A4\u30AA\u30EC\u30C3\u30C8",
      pink: "\u30D0\u30FC\u30D3\u30FC\u30D4\u30F3\u30AF",
      red: "\u30A8\u30EC\u30AF\u30C8\u30EA\u30C3\u30AF\u30EC\u30C3\u30C9",
      orange: "\u30BB\u30FC\u30D5\u30C6\u30A3\u30AA\u30EC\u30F3\u30B8"
    }
  },
  agent: {
    applied: "\u3053\u306E\u30C1\u30E3\u30C3\u30C8\u3092\u8868\u793A\u3057\u3066\u3044\u308B Hermes Desktop \u306E\u30A6\u30A3\u30F3\u30C9\u30A6\u306B\u9069\u7528\u3057\u307E\u3057\u305F\u3002",
    pending: "\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002\u3053\u306E\u30C1\u30E3\u30C3\u30C8\u3092\u8868\u793A\u3057\u3066\u3044\u308B Hermes Desktop \u306E\u30A6\u30A3\u30F3\u30C9\u30A6\u304C\u306A\u3044\u305F\u3081\u3001\u6B21\u306B\u3053\u306E\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u306B\u63A5\u7D9A\u3057\u305F\u3068\u304D\u306B Hermes Desktop \u304C\u9069\u7528\u3057\u307E\u3059\u3002",
    list: "Aether \u306E\u30C6\u30FC\u30DE(/aether <name> \u3067\u9069\u7528\u3001/aether off \u3067\u30AA\u30D5):",
    offChoice: "\u524D\u306E\u30C6\u30FC\u30DE\u306B\u623B\u3059",
    pick: "\u30E9\u30A4\u30D6\u30C6\u30FC\u30DE\u3092\u9078\u3076",
    usage: "\u4F7F\u3044\u65B9: /aether <name> | /aether off | /aether list | /aether schedule\u3002\u6B32\u3057\u3044\u96F0\u56F2\u6C17\u3092 Hermes \u306B\u4F1D\u3048\u308B\u3060\u3051\u3067\u3082\u5927\u4E08\u592B\u3067\u3059\u3002",
    scheduleUsage: "\u4F7F\u3044\u65B9: /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "\u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u5909\u3048\u308B\u306B\u306F\u3001\u3053\u306E\u30C1\u30E3\u30C3\u30C8\u3092 Hermes Desktop \u3067\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002",
    scheduleOpen: "Aether \u306E\u8A2D\u5B9A\u3067\u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u958B\u304D\u307E\u3057\u305F\u3002",
    scheduleOn: "\u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u30AA\u30F3\u306B\u3057\u307E\u3057\u305F\u3002",
    scheduleOff: "\u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u30AA\u30D5\u306B\u3057\u307E\u3057\u305F\u3002",
    scheduleResume: "\u30C6\u30FC\u30DE\u306E\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u518D\u958B\u3057\u307E\u3057\u305F\u3002",
    offLive: "Aether \u306E\u80CC\u666F\u3092\u30AA\u30D5\u306B\u3057\u307E\u3057\u305F\u3002",
    offPending: "Hermes Desktop \u306F\u63A5\u7D9A\u3057\u305F\u3068\u304D\u306B\u80CC\u666F\u3092\u30AA\u30D5\u306B\u3057\u307E\u3059\u3002",
    unknown: "{name} \u3068\u3044\u3046 Aether \u306E\u30C6\u30FC\u30DE\u306F\u3042\u308A\u307E\u305B\u3093\u3002/aether list \u3092\u8A66\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    themeSet: "Aether: {name}\u3002",
    notes: {
      text: "\u6587\u5B57",
      mutedText: "\u88DC\u52A9\u30C6\u30AD\u30B9\u30C8",
      accentName: "\u30A2\u30AF\u30BB\u30F3\u30C8",
      lightened: "{name}\u3092 {old} \u304B\u3089 {new} \u306B\u660E\u308B\u304F\u3057\u3001\u80CC\u666F\u306E\u4E0A\u3067\u3082\u8AAD\u307F\u3084\u3059\u304F\u3057\u307E\u3057\u305F({ratio}:1)\u3002",
      darkened: "{name}\u3092 {old} \u304B\u3089 {new} \u306B\u6697\u304F\u3057\u3001\u80CC\u666F\u306E\u4E0A\u3067\u3082\u8AAD\u307F\u3084\u3059\u304F\u3057\u307E\u3057\u305F({ratio}:1)\u3002",
      accentLightened: "{name}\u3092 {old} \u304B\u3089 {new} \u306B\u660E\u308B\u304F\u3057\u3001\u80CC\u666F\u306E\u4E0A\u3067\u3082\u898B\u3048\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F({ratio}:1)\u3002",
      accentDarkened: "{name}\u3092 {old} \u304B\u3089 {new} \u306B\u6697\u304F\u3057\u3001\u80CC\u666F\u306E\u4E0A\u3067\u3082\u898B\u3048\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F({ratio}:1)\u3002",
      backgroundDarker: "\u80CC\u666F\u3092 {old} \u304B\u3089 {new} \u306B\u6697\u304F\u3057\u307E\u3057\u305F\u3002\u4E2D\u9593\u306E\u660E\u308B\u3055\u3067\u306F\u6587\u5B57\u304C\u8AAD\u307F\u3084\u3059\u304F\u4FDD\u3066\u306A\u3044\u305F\u3081\u3067\u3059\u3002\u8272\u76F8\u306F\u305D\u306E\u307E\u307E\u3067\u3059\u3002",
      backgroundLighter: "\u80CC\u666F\u3092 {old} \u304B\u3089 {new} \u306B\u660E\u308B\u304F\u3057\u307E\u3057\u305F\u3002\u4E2D\u9593\u306E\u660E\u308B\u3055\u3067\u306F\u6587\u5B57\u304C\u8AAD\u307F\u3084\u3059\u304F\u4FDD\u3066\u306A\u3044\u305F\u3081\u3067\u3059\u3002\u8272\u76F8\u306F\u305D\u306E\u307E\u307E\u3067\u3059\u3002",
      glass: "\u30B7\u30FC\u30F3\u306E\u6700\u3082\u660E\u308B\u3044\u90E8\u5206\u306E\u4E0A\u3067\u3082\u6587\u5B57\u304C\u8AAD\u3081\u308B\u3088\u3046\u3001\u30B7\u30FC\u30F3\u3092\u8986\u3046\u30AC\u30E9\u30B9\u3092\u5C11\u3057\u539A\u304F\u3057\u307E\u3057\u305F({old} \u304B\u3089 {new}\u3001{ratio}:1)\u3002",
      softened: "\u30B7\u30FC\u30F3\u304C\u660E\u308B\u3059\u304E\u3066\u6587\u5B57\u3092\u8AAD\u307F\u3084\u3059\u304F\u4FDD\u3066\u306A\u3044\u305F\u3081\u3001\u30AC\u30E9\u30B9\u3092\u6700\u3082\u539A\u304F\u3057\u3001\u30B7\u30FC\u30F3\u306E\u8272\u3092\u80CC\u666F\u306E\u65B9\u3078 {percent}% \u548C\u3089\u3052\u307E\u3057\u305F\u3002",
      presetName: "{name} \u3068\u3057\u3066\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002{preset} \u306F\u30D7\u30EA\u30BB\u30C3\u30C8\u3067\u3001\u30D7\u30EA\u30BB\u30C3\u30C8\u306F\u540D\u524D\u3092\u5909\u3048\u307E\u305B\u3093\u3002",
      textPicked: "\u65B0\u3057\u3044\u80CC\u666F\u306B\u5408\u308F\u305B\u3066\u6587\u5B57\u306E\u8272\u3092\u9078\u3073\u307E\u3057\u305F\u3002",
      calmest: "\u30B7\u30FC\u30F3\u306E\u6700\u3082\u7A4F\u3084\u304B\u306A\u8272\u304C\u65B0\u3057\u3044\u80CC\u666F\u306B\u5408\u3046\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002"
    }
  },
  presets: {
    "aether-olympus": "\u96F2\u306E\u4E0A\u306E\u795E\u6BBF\u3002\u523B\u307E\u308C\u305F\u592A\u967D\u306E\u5149\u304C\u5C4B\u6839\u3092\u6301\u3061\u4E0A\u3052\u308B\u3001Nous \u30D6\u30EB\u30FC\u3068\u91D1",
    "aether-cyanotype": "\u7D19\u306B\u306B\u3058\u3080 Nous \u30D6\u30EB\u30FC\u306E\u30A4\u30F3\u30AF\u306E\u70B9\u63CF\u3002\u307E\u3060\u73FE\u50CF\u4E2D\u306E\u30D7\u30EA\u30F3\u30C8\u306E\u3088\u3046\u306B\u6F02\u3046",
    "aether-aether": "\u96EA\u306E\u5CF0\u306E\u4E0A\u306B\u5F27\u3092\u63CF\u304F\u30AA\u30FC\u30ED\u30E9\u3002\u9759\u304B\u306A\u5C71\u306E\u6E56\u306B\u6620\u308A\u8FBC\u3080",
    "aether-alpenglow": "\u7D2B\u306E\u5915\u66AE\u308C\u306B\u6EB6\u3051\u3066\u3044\u304F\u5C71\u4E26\u307F\u3002\u8C37\u306E\u9727\u304C\u305D\u306E\u9593\u3092\u6F02\u3046",
    "aether-event-horizon": "\u81EA\u3089\u306E\u5149\u3092\u307E\u3068\u3046\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3002\u5186\u76E4\u304C\u71C3\u3048\u308B\u8F2A\u306B\u3086\u304C\u3080",
    "aether-earthrise": "\u4E16\u754C\u306E\u7E01\u304B\u3089\u6607\u308B\u591C\u660E\u3051\u3002\u591C\u306E\u5074\u306B\u306F\u8857\u306E\u706F\u308A",
    "aether-selene": "\u9759\u304B\u306A\u591C\u306E\u6D77\u306B\u5149\u306E\u9053\u3092\u6577\u304F\u6E80\u6708",
    "aether-mirage": "\u9EC4\u91D1\u306E\u6642\u9593\u306E\u7802\u4E18\u3002\u98A8\u304C\u7A1C\u7DDA\u304B\u3089\u7802\u3092\u5439\u304D\u6D41\u3059",
    "aether-above-the-clouds": "\u591C\u660E\u3051\u306E\u96F2\u6D77\u3002\u7A93\u5074\u306E\u5E2D\u304B\u3089\u898B\u305F\u773A\u3081",
    "aether-after-hours": "\u96E8\u306E\u30CD\u30AA\u30F3\u306E\u8857\u3002\u7A93\u306E\u660E\u304B\u308A\u304C\u6FE1\u308C\u305F\u901A\u308A\u306B\u6620\u308B",
    "aether-hanami": "\u982D\u4E0A\u306E\u685C\u306E\u679D\u3068\u3001\u6625\u306E\u5149\u306E\u4E2D\u3092\u821E\u3044\u843D\u3061\u308B\u82B1\u3073\u3089",
    "aether-helios": "\u679C\u3066\u3057\u306A\u3044\u30B0\u30EA\u30C3\u30C9\u306E\u4E0A\u306E\u7E1E\u6A21\u69D8\u306E\u592A\u967D\u3002\u53E4\u3044\u30A2\u30FC\u30B1\u30FC\u30C9\u7B50\u4F53\u306E\u3088\u3046\u306A\u30C7\u30A3\u30B6",
    "aether-talaria": "\u96F2\u6D77\u306E\u4E0A\u3092\u5168\u901F\u529B\u3067\u98DB\u3076\u9280\u306E\u7FFC\u3002\u98A8\u304C\u7FBD\u3092\u5F15\u304D\u3061\u304E\u308B",
    "aether-styx": "\u3086\u3063\u304F\u308A\u6D41\u308C\u308B\u6697\u3044\u5DDD\u306E\u7B49\u9AD8\u7DDA\u3002Hermes \u304C\u5411\u3053\u3046\u5CB8\u3078\u5C0E\u304F",
    "aether-phosphor": "\u304A\u306A\u3058\u307F\u306E Hermes \u306E\u7425\u73C0\u8272\u30BF\u30FC\u30DF\u30CA\u30EB\u3002\u6587\u5B57\u304C\u96E8\u306E\u3088\u3046\u306B\u964D\u308B",
    "aether-caduceus-gold": "Hermes \u306E\u65D7\u306E\u91D1\u304B\u3089\u9285\u8272\u306E\u4E2D\u3092\u7ACB\u3061\u306E\u307C\u308B\u706B\u82B1\u3002\u30D4\u30AF\u30BB\u30EB\u306E\u30C7\u30A3\u30B6",
    "aether-folio": "\u7D19\u306B 1 \u30D3\u30C3\u30C8\u306E\u30A4\u30F3\u30AF\u3067\u63CF\u3044\u305F\u5C71\u3005\u3002\u53E4\u3044\u30D5\u30A3\u30FC\u30EB\u30C9\u30CE\u30FC\u30C8\u306E 1 \u30DA\u30FC\u30B8\u306E\u3088\u3046",
    "aether-pocket": "\u643A\u5E2F\u30B2\u30FC\u30E0\u6A5F\u306E 4 \u8272\u306E\u7DD1\u3067\u63CF\u3044\u305F\u6708\u591C\u306E\u6D77\u3002\u7C97\u304F\u61D0\u304B\u3057\u3044",
    "aether-solstice": "Hermes \u30CD\u30A4\u30D3\u30FC\u3067\u63CF\u304F\u30AA\u30EA\u30E5\u30F3\u30DD\u30B9\u306E\u6700\u3082\u9577\u3044\u591C\u3002\u795E\u6BBF\u306B\u96EA\u3001\u592A\u967D\u306E\u6700\u521D\u306E\u91D1\u8272\u304C\u623B\u3063\u3066\u304F\u308B",
    "aether-hestia": "\u77F3\u306E\u304B\u307E\u3069\u306B\u71C3\u3048\u308B\u7089\u306E\u5973\u795E\u306E\u706B\u3002\u30EC\u30F3\u30AC\u306B\u6696\u304B\u306A\u5149\u3001\u7A93\u30AC\u30E9\u30B9\u306B\u971C",
    "aether-boreas": "\u5C71\u4E26\u307F\u3092\u8D8A\u3048\u308B\u5317\u98A8\u3002\u7D19\u306B\u30A4\u30F3\u30AF\u3068\u6DE1\u3044\u9752\u3067\u63CF\u3044\u305F\u5439\u96EA",
    "aether-hyperborea": "\u5317\u98A8\u306E\u5411\u3053\u3046\u306E\u5730\u3002\u96EA\u539F\u3068\u677E\u306E\u7A1C\u7DDA\u306E\u4E0A\u306B\u4E09\u91CD\u306E\u30AB\u30FC\u30C6\u30F3\u306E\u30AA\u30FC\u30ED\u30E9",
    "aether-saturnalia": "\u30AF\u30EA\u30B9\u30DE\u30B9\u30A4\u30D6\u3002\u661F\u3068\u8D08\u308A\u7269\u306E\u3042\u308B\u5149\u308B\u30C4\u30EA\u30FC\u3001\u96EA\u306E\u5C4B\u6839\u3001\u9001\u4FE1\u3059\u308B\u3068\u305D\u308A\u304C\u6708\u3092\u6A2A\u5207\u308B",
    "aether-kairos": "\u795E\u6BBF\u306E\u8857\u306E\u771F\u591C\u4E2D\u3002\u3061\u3087\u3046\u3069\u305D\u306E\u77AC\u9593\u306E\u82B1\u706B\u3001\u5927\u6666\u65E5\u306E\u305F\u3081\u306B",
    "aether-pocket-winter": "\u643A\u5E2F\u30B2\u30FC\u30E0\u6A5F\u306E 4 \u8272\u306E\u7DD1\u3067\u63CF\u3044\u305F\u96EA\u3001\u677E\u3068\u4F4E\u3044\u6708",
    "aether-evergreen-folio": "\u3042\u305F\u305F\u304B\u306A\u7D19\u306B\u3084\u308F\u3089\u304B\u306A\u7DD1\u306E\u30A4\u30F3\u30AF\u3067\u63CF\u3044\u305F\u677E\u6797\u3068\u3001\u305D\u306E\u7E01\u306E\u5C71\u5C0F\u5C4B\u3002\u51AC\u306E\u30D5\u30A3\u30FC\u30EB\u30C9\u30CE\u30FC\u30C8\u306E\u3088\u3046"
  }
};

// locales/ru.json
var ru_default = {
  common: {
    on: "\u0412\u043A\u043B.",
    off: "\u0412\u044B\u043A\u043B.",
    undo: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C",
    apply: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
    gallery: "\u0413\u0430\u043B\u0435\u0440\u0435\u044F",
    cancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
    resume: "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C",
    settings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    customise: "\u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C",
    onNow: "\u0421\u0435\u0439\u0447\u0430\u0441 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430",
    delete: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C"
  },
  parts: {
    morning: "\u0423\u0442\u0440\u043E",
    evening: "\u0412\u0435\u0447\u0435\u0440",
    night: "\u041D\u043E\u0447\u044C"
  },
  chip: {
    aria: "\u0422\u0435\u043C\u0430 Aether: {name}",
    allSettings: "\u0412\u0441\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 Aether",
    paused: "\u0420\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u043D\u0430 \u043F\u0430\u0443\u0437\u0435 \u0434\u043E {time}",
    next: "{part}: \u0442\u0435\u043C\u0430 \u0432 {time}"
  },
  notice: {
    isOn: "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u0430 \u0442\u0435\u043C\u0430 {name}",
    motion: "\u0414\u0432\u0438\u0436\u0435\u043D\u0438\u0435: {mode}",
    inComposer: "\u0412\u0430\u0448 \u0437\u0430\u043F\u0440\u043E\u0441 \u0432 \u043F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430: \u043D\u0430\u0436\u043C\u0438\u0442\u0435 Enter, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0435\u0433\u043E Hermes."
  },
  appearance: {
    title: "\u0416\u0438\u0432\u044B\u0435 \u0442\u0435\u043C\u044B",
    isOn: "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u0430 \u0442\u0435\u043C\u0430 {name}.",
    desc: "\u0410\u043D\u0438\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0441\u0446\u0435\u043D\u044B \u043E\u0442 Aether, \u0438\u043B\u0438 \u043F\u043E\u043F\u0440\u043E\u0441\u0438\u0442\u0435 Hermes \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u0441\u0432\u043E\u044E.",
    open: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0433\u0430\u043B\u0435\u0440\u0435\u044E",
    motion: "\u0414\u0432\u0438\u0436\u0435\u043D\u0438\u0435"
  },
  palette: {
    gallery: "Aether: \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0433\u0430\u043B\u0435\u0440\u0435\u044E \u0442\u0435\u043C",
    off: "Aether: \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0444\u043E\u043D",
    motion: "Aether: \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435 (\u043F\u043E\u043B\u043D\u043E\u0435, \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0435, \u043D\u0435\u043F\u043E\u0434\u0432\u0438\u0436\u043D\u043E\u0435)",
    schedule: "Aether: \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C...",
    resume: "Aether: \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C",
    describe: "Aether: \u043E\u043F\u0438\u0441\u0430\u0442\u044C \u043D\u043E\u0432\u0443\u044E \u0442\u0435\u043C\u0443..."
  },
  prompt: {
    make: "\u0421\u0434\u0435\u043B\u0430\u0439 \u043C\u043D\u0435 \u0442\u0435\u043C\u0443 Aether \u0434\u043B\u044F Hermes Desktop: {want}",
    draft: "\u0421\u0434\u0435\u043B\u0430\u0439 \u043C\u043D\u0435 \u0442\u0435\u043C\u0443 Aether \u0434\u043B\u044F Hermes Desktop: "
  },
  settings: {
    motion: {
      title: "\u0414\u0432\u0438\u0436\u0435\u043D\u0438\u0435",
      desc: "\u041F\u043E\u043B\u043D\u043E\u0435 \u0430\u043D\u0438\u043C\u0438\u0440\u0443\u0435\u0442 \u0441\u0446\u0435\u043D\u0443 \u0441 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u043E\u043C, \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u043C \u043D\u0438\u0436\u0435. \u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0435 \u043C\u0435\u0434\u043B\u0435\u043D\u043D\u0435\u0435 \u0438 \u043B\u0435\u0433\u0447\u0435. \u041D\u0435\u043F\u043E\u0434\u0432\u0438\u0436\u043D\u043E\u0435 \u0440\u0438\u0441\u0443\u0435\u0442 \u043E\u0434\u0438\u043D \u043A\u0430\u0434\u0440 \u0438 \u043E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442\u0441\u044F.",
      full: "\u041F\u043E\u043B\u043D\u043E\u0435",
      calm: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0435",
      still: "\u041D\u0435\u043F\u043E\u0434\u0432\u0438\u0436\u043D\u043E\u0435"
    },
    living: {
      title: "\u0416\u0438\u0432\u044B\u0435 \u0441\u0446\u0435\u043D\u044B",
      desc: "\u0412\u044B\u043A\u043B. \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u0441\u0446\u0435\u043D\u044B \u043A\u0430\u043A \u0435\u0441\u0442\u044C. \u0410\u0442\u043C\u043E\u0441\u0444\u0435\u0440\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u043F\u043E\u0433\u043E\u0434\u0443 \u0438 \u0441\u043B\u0435\u0434\u0443\u0435\u0442 \u0432\u0430\u0448\u0438\u043C \u0447\u0430\u0441\u0430\u043C. \u041E\u0442\u043A\u043B\u0438\u043A \u0442\u0430\u043A\u0436\u0435 \u043E\u0442\u0432\u0435\u0447\u0430\u0435\u0442 \u043D\u0430 \u0442\u043E, \u0447\u0442\u043E \u0434\u0435\u043B\u0430\u0435\u0442 Hermes: \u043F\u043E\u0440\u044B\u0432 \u0432\u0435\u0442\u0440\u0430, \u043A\u043E\u0433\u0434\u0430 \u0432\u044B \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435, \u0432\u0441\u043F\u043B\u0435\u0441\u043A, \u043F\u043E\u043A\u0430 \u043E\u043D \u0434\u0443\u043C\u0430\u0435\u0442, \u0432\u0441\u043F\u044B\u0448\u043A\u0430, \u043A\u043E\u0433\u0434\u0430 \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442 \u043E\u0442\u0432\u0435\u0442.",
      off: "\u0412\u044B\u043A\u043B.",
      ambient: "\u0410\u0442\u043C\u043E\u0441\u0444\u0435\u0440\u0430",
      reactive: "\u041E\u0442\u043A\u043B\u0438\u043A"
    },
    touches: {
      label: "\u0421\u043D\u0435\u0433 \u0438 \u0438\u043D\u0435\u0439 \u0432 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0438",
      desc: "\u0421\u043D\u0435\u0433, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u043A\u043E\u043F\u0438\u0442\u0441\u044F \u043D\u0430 \u043F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430, \u0438\u043D\u0435\u0439 \u043D\u0430 \u0441\u0442\u0435\u043A\u043B\u0435 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438 \u0438 \u0441\u043E\u0441\u0443\u043B\u044C\u043A\u0438 \u043F\u043E\u0434 \u0441\u0442\u0440\u043E\u043A\u043E\u0439 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0430, \u0432 \u0442\u0435\u043C\u0430\u0445, \u0433\u0434\u0435 \u043E\u043D\u0438 \u0435\u0441\u0442\u044C. \u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u0441\u043D\u0435\u0433, \u0447\u0442\u043E\u0431\u044B \u0441\u0442\u0440\u044F\u0445\u043D\u0443\u0442\u044C \u0435\u0433\u043E, \u0438\u043B\u0438 \u043F\u0440\u043E\u0432\u0435\u0434\u0438\u0442\u0435 \u043F\u043E \u043D\u0435\u043C\u0443, \u0447\u0442\u043E\u0431\u044B \u0441\u043C\u0430\u0445\u043D\u0443\u0442\u044C."
    },
    chatSnow: {
      label: "\u0421\u043D\u0435\u0433 \u043D\u0430 \u043F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430 \u0432 \u043B\u044E\u0431\u043E\u0439 \u0442\u0435\u043C\u0435",
      desc: "\u0421\u043D\u0435\u0433 \u043F\u0430\u0434\u0430\u0435\u0442 \u0438 \u043A\u043E\u043F\u0438\u0442\u0441\u044F \u043D\u0430 \u043F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430, \u043A\u0430\u043A\u0430\u044F \u0431\u044B \u0442\u0435\u043C\u0430 \u043D\u0438 \u0431\u044B\u043B\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430. \u0412 \u043A\u0430\u0436\u0434\u043E\u0439 \u0442\u0435\u043C\u0435 \u0435\u0433\u043E \u043C\u043E\u0436\u043D\u043E \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C."
    },
    frostAll: {
      label: "\u0418\u043D\u0435\u0439 \u043D\u0430 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438 \u0432 \u043B\u044E\u0431\u043E\u0439 \u0442\u0435\u043C\u0435",
      desc: "\u0418\u043D\u0435\u0439 \u043F\u043E\u044F\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u043D\u0430 \u0441\u0442\u0435\u043A\u043B\u0435 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438, \u043A\u0430\u043A\u0430\u044F \u0431\u044B \u0442\u0435\u043C\u0430 \u043D\u0438 \u0431\u044B\u043B\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430, \u0438 \u0435\u0433\u043E \u043C\u043E\u0436\u043D\u043E \u0441\u043C\u0430\u0445\u043D\u0443\u0442\u044C \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0435\u043C. \u0412 \u043A\u0430\u0436\u0434\u043E\u0439 \u0442\u0435\u043C\u0435 \u0435\u0433\u043E \u043C\u043E\u0436\u043D\u043E \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C."
    },
    seasonal: {
      label: "\u0421\u0435\u0437\u043E\u043D\u043D\u0430\u044F \u043F\u043E\u0433\u043E\u0434\u0430",
      desc: "\u0421 \u0434\u0435\u043A\u0430\u0431\u0440\u044F \u043F\u043E \u0444\u0435\u0432\u0440\u0430\u043B\u044C \u0432 \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0445 \u0441\u0446\u0435\u043D\u0430\u0445 \u0438\u043D\u043E\u0433\u0434\u0430 \u0438\u0434\u0451\u0442 \u0441\u043D\u0435\u0433."
    },
    strength: {
      title: "\u041D\u0430\u0441\u044B\u0449\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u0441\u0446\u0435\u043D\u044B",
      desc: "\u0421\u0431\u0430\u043B\u0430\u043D\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442 \u0433\u0430\u0440\u0430\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442 \u0442\u0435\u043A\u0441\u0442\u0430 \u043A\u0430\u0436\u0434\u043E\u0439 \u0442\u0435\u043C\u044B. \u042F\u0440\u043A\u0430\u044F \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u0435\u0442 \u0431\u043E\u043B\u044C\u0448\u0435 \u0441\u0446\u0435\u043D\u044B, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0442\u0435\u043A\u0441\u0442 \u043D\u0430\u0434 \u0441\u0430\u043C\u044B\u043C\u0438 \u0441\u0432\u0435\u0442\u043B\u044B\u043C\u0438 \u043C\u0435\u0441\u0442\u0430\u043C\u0438 (\u043B\u0443\u043D\u043E\u0439, \u0441\u043E\u043B\u043D\u0446\u0435\u043C) \u043C\u043E\u0436\u0435\u0442 \u0447\u0438\u0442\u0430\u0442\u044C\u0441\u044F \u0445\u0443\u0436\u0435. \u0421\u043F\u043E\u043A\u043E\u0439\u043D\u0430\u044F \u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 \u0434\u043B\u044F \u0434\u043E\u043B\u0433\u043E\u0433\u043E \u0447\u0442\u0435\u043D\u0438\u044F.",
      calm: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u0430\u044F",
      balanced: "\u0421\u0431\u0430\u043B\u0430\u043D\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F",
      vivid: "\u042F\u0440\u043A\u0430\u044F"
    },
    glass: {
      label: "\u041C\u0430\u0442\u043E\u0432\u043E\u0435 \u0441\u0442\u0435\u043A\u043B\u043E \u0437\u0430 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u044C\u044E",
      desc: "\u041C\u0430\u0442\u0438\u0440\u0443\u0435\u0442 \u0441\u0446\u0435\u043D\u0443 \u0437\u0430 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u044C\u044E, \u0447\u0442\u043E\u0431\u044B \u0435\u0451 \u0442\u0435\u043A\u0441\u0442 \u043B\u0435\u0433\u043A\u043E \u0447\u0438\u0442\u0430\u043B\u0441\u044F \u0432 \u0441\u0432\u0435\u0442\u043B\u044B\u0445 \u0442\u0435\u043C\u0430\u0445. \u0421\u043B\u0435\u0434\u0443\u0435\u0442 \u043D\u0430\u0441\u044B\u0449\u0435\u043D\u043D\u043E\u0441\u0442\u0438 \u0441\u0446\u0435\u043D\u044B: \u043F\u043B\u043E\u0442\u043D\u0435\u0435 \u043F\u0440\u0438 \u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0439, \u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u0435\u0435 \u043F\u0440\u0438 \u042F\u0440\u043A\u043E\u0439."
    },
    glassTint: {
      label: "\u041E\u0442\u0442\u0435\u043D\u043E\u043A \u0441\u0442\u0435\u043A\u043B\u0430",
      desc: "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0446\u0432\u0435\u0442\u0430 \u0442\u0435\u043C\u044B \u043D\u0435\u0441\u0451\u0442 \u0441\u0442\u0435\u043A\u043B\u043E. \u041C\u0435\u043D\u044C\u0448\u0435 \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u0435\u0442 \u0431\u043E\u043B\u044C\u0448\u0435 \u0441\u0446\u0435\u043D\u044B."
    },
    glassBlur: {
      label: "\u0420\u0430\u0437\u043C\u044B\u0442\u0438\u0435 \u0441\u0442\u0435\u043A\u043B\u0430",
      desc: "\u041D\u0430\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u043C\u044F\u0433\u043A\u043E \u0441\u0442\u0435\u043A\u043B\u043E \u0440\u0430\u0437\u043C\u044B\u0432\u0430\u0435\u0442 \u0441\u0446\u0435\u043D\u0443 \u0437\u0430 \u0441\u043E\u0431\u043E\u0439."
    },
    glassShine: {
      label: "\u0411\u043B\u0435\u0441\u043A \u0441\u0442\u0435\u043A\u043B\u0430",
      desc: "\u0421\u0432\u0435\u0442 \u043D\u0430 \u0441\u0442\u0435\u043A\u043B\u0435: \u0435\u0433\u043E \u043A\u0440\u043E\u043C\u043A\u0430, \u043E\u0442\u0431\u043B\u0435\u0441\u043A \u0438 \u0441\u0432\u0435\u0447\u0435\u043D\u0438\u0435, \u0447\u0442\u043E \u0441\u043B\u0435\u0434\u0443\u0435\u0442 \u0437\u0430 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0435\u043C."
    },
    reduced: {
      label: "\u0423\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C \u0443\u043C\u0435\u043D\u044C\u0448\u0435\u043D\u0438\u0435 \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F \u0432 \u0441\u0438\u0441\u0442\u0435\u043C\u0435",
      on: "\u0421\u0438\u0441\u0442\u0435\u043C\u0430 \u043F\u0440\u043E\u0441\u0438\u0442 \u0443\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0441\u0446\u0435\u043D\u044B \u043D\u0435\u043F\u043E\u0434\u0432\u0438\u0436\u043D\u044B.",
      off: "\u041E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C \u0441\u0446\u0435\u043D\u044B, \u043A\u043E\u0433\u0434\u0430 \u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u043F\u0440\u043E\u0441\u0438\u0442 \u0443\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435."
    },
    pause: {
      label: "\u041F\u0430\u0443\u0437\u0430, \u043A\u043E\u0433\u0434\u0430 Hermes \u0432 \u0444\u043E\u043D\u0435",
      desc: "\u0421\u0446\u0435\u043D\u044B \u0432\u0441\u0435\u0433\u0434\u0430 \u0437\u0430\u0441\u044B\u043F\u0430\u044E\u0442, \u043F\u043E\u043A\u0430 Hermes \u0441\u043A\u0440\u044B\u0442 \u0438\u043B\u0438 \u0441\u0432\u0451\u0440\u043D\u0443\u0442. \u042D\u0442\u0430 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 \u0442\u0430\u043A\u0436\u0435 \u0441\u0442\u0430\u0432\u0438\u0442 \u0438\u0445 \u043D\u0430 \u043F\u0430\u0443\u0437\u0443, \u043F\u043E\u043A\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u043E \u0434\u0440\u0443\u0433\u043E\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435."
    },
    pointer: {
      title: "\u0420\u0435\u0430\u043A\u0446\u0438\u044F \u043D\u0430 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C",
      desc: "\u041A\u0430\u043A \u0441\u0446\u0435\u043D\u0430 \u043E\u0442\u043A\u043B\u0438\u043A\u0430\u0435\u0442\u0441\u044F \u043D\u0430 \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F \u0438 \u0437\u0430\u0442\u0438\u0445\u0430\u0435\u0442, \u043A\u043E\u0433\u0434\u0430 \u0432\u044B \u043E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442\u0435\u0441\u044C \u043F\u043E\u0447\u0438\u0442\u0430\u0442\u044C. \u0410\u0432\u0442\u043E \u043F\u043E\u0434\u0431\u0438\u0440\u0430\u0435\u0442 \u0440\u0435\u0430\u043A\u0446\u0438\u044E \u0434\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0439 \u0441\u0446\u0435\u043D\u044B: {modes}. \u0412\u044B\u043A\u043B. \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u0441\u0446\u0435\u043D\u0443 \u043D\u0435\u043F\u043E\u0434\u0432\u0438\u0436\u043D\u043E\u0439.",
      mode: "{name} ({note})",
      auto: "\u0410\u0432\u0442\u043E",
      off: "\u0412\u044B\u043A\u043B.",
      lens: "\u041B\u0438\u043D\u0437\u0430",
      ripples: "\u0420\u044F\u0431\u044C",
      well: "\u0413\u0440\u0430\u0432\u0438\u0442\u0430\u0446\u0438\u044F",
      repel: "\u041E\u0442\u0442\u0430\u043B\u043A\u0438\u0432\u0430\u043D\u0438\u0435",
      wind: "\u0412\u0435\u0442\u0435\u0440",
      lensNote: "\u0441\u0446\u0435\u043D\u0430 \u0438\u0437\u0433\u0438\u0431\u0430\u0435\u0442\u0441\u044F \u0432\u043E\u043A\u0440\u0443\u0433 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F, \u043A\u0430\u043A \u0441\u0442\u0435\u043A\u043B\u043E",
      ripplesNote: "\u0437\u0430 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0435\u043C \u0442\u044F\u043D\u0435\u0442\u0441\u044F \u0441\u043B\u0435\u0434, \u0430 \u0449\u0435\u043B\u0447\u043A\u0438 \u0440\u0430\u0441\u0445\u043E\u0434\u044F\u0442\u0441\u044F \u043A\u0440\u0443\u0433\u0430\u043C\u0438",
      wellNote: "\u0441\u0446\u0435\u043D\u0443 \u0437\u0430\u0442\u044F\u0433\u0438\u0432\u0430\u0435\u0442 \u0438 \u0437\u0430\u043A\u0440\u0443\u0447\u0438\u0432\u0430\u0435\u0442 \u043A \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044E",
      repelNote: "\u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C \u0440\u0430\u0441\u0442\u0430\u043B\u043A\u0438\u0432\u0430\u0435\u0442 \u0441\u0446\u0435\u043D\u0443, \u0430 \u0449\u0435\u043B\u0447\u043A\u0438 \u043F\u043E\u0441\u044B\u043B\u0430\u044E\u0442 \u0443\u0434\u0430\u0440\u043D\u0443\u044E \u0432\u043E\u043B\u043D\u0443",
      windNote: "\u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F \u0433\u043E\u043D\u0438\u0442 \u0441\u0446\u0435\u043D\u0443, \u043A\u0430\u043A \u0432\u0435\u0442\u0435\u0440"
    },
    quality: {
      title: "\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u043E",
      desc: "\u0427\u0430\u0441\u0442\u043E\u0442\u0430 \u043A\u0430\u0434\u0440\u043E\u0432 \u0438 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u0435 \u0434\u043B\u044F \u043F\u043B\u0430\u0432\u043D\u044B\u0445 \u0441\u0446\u0435\u043D. \u0420\u0430\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0438 \u043F\u0438\u043A\u0441\u0435\u043B\u044C\u043D\u044B\u0435 \u0441\u0446\u0435\u043D\u044B \u0447\u0451\u0442\u043A\u0438\u0435 \u043D\u0430 \u043B\u044E\u0431\u043E\u043C \u0443\u0440\u043E\u0432\u043D\u0435.",
      battery: "\u042D\u043A\u043E\u043D\u043E\u043C\u043D\u043E\u0435",
      balanced: "\u0421\u0431\u0430\u043B\u0430\u043D\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E\u0435",
      high: "\u0412\u044B\u0441\u043E\u043A\u043E\u0435"
    },
    toast: {
      label: "\u0421\u043E\u043E\u0431\u0449\u0430\u0442\u044C \u043E \u0441\u043C\u0435\u043D\u0435 \u0442\u0435\u043C\u044B",
      desc: "\u041A\u043E\u0440\u043E\u0442\u043A\u043E\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435 \u0441 \u043A\u043D\u043E\u043F\u043A\u043E\u0439 \u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C, \u043A\u043E\u0433\u0434\u0430 Hermes \u0438\u043B\u0438 /aether \u043C\u0435\u043D\u044F\u044E\u0442 \u0432\u0430\u0448\u0443 \u0442\u0435\u043C\u0443."
    },
    gallery: {
      title: "\u0413\u0430\u043B\u0435\u0440\u0435\u044F \u0442\u0435\u043C",
      desc: "\u0413\u043E\u0442\u043E\u0432\u044B\u0435 \u0442\u0435\u043C\u044B, \u0442\u0435\u043C\u044B, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 Hermes \u0441\u0434\u0435\u043B\u0430\u043B \u0434\u043B\u044F \u0432\u0430\u0441, \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044B\u0435 \u0442\u0435\u043C\u044B \u0434\u0440\u0443\u0433\u0438\u0445 \u0430\u0432\u0442\u043E\u0440\u043E\u0432 \u0438 \u043F\u043E\u043B\u0435, \u0447\u0442\u043E\u0431\u044B \u043E\u043F\u0438\u0441\u0430\u0442\u044C \u043D\u043E\u0432\u0443\u044E.",
      open: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0433\u0430\u043B\u0435\u0440\u0435\u044E"
    },
    section: {
      look: "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
      speed: "\u041F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C",
      more: "\u0415\u0449\u0451"
    }
  },
  schedule: {
    toggle: "\u041C\u0435\u043D\u044F\u0442\u044C \u0442\u0435\u043C\u0443 \u043F\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u0441\u0443\u0442\u043E\u043A",
    toggleDesc: "\u0422\u0435\u043C\u044B \u0441\u0430\u043C\u0438 \u0441\u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u0432 \u0442\u0435\u0447\u0435\u043D\u0438\u0435 \u0434\u043D\u044F, \u0432 \u0432\u0430\u0448\u0435\u043C \u0447\u0430\u0441\u043E\u0432\u043E\u043C \u043F\u043E\u044F\u0441\u0435. \u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0434\u043E\u043F\u0438\u0441\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u043E\u0442\u0432\u0435\u0442, \u0437\u0430\u0442\u0435\u043C \u0441\u0446\u0435\u043D\u0430 \u043F\u043B\u0430\u0432\u043D\u043E \u043F\u0435\u0440\u0435\u0442\u0435\u043A\u0430\u0435\u0442 \u0432 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0443\u044E. \u0415\u0441\u043B\u0438 \u0432\u044B \u0441\u0430\u043C\u0438 \u0432\u044B\u0431\u0435\u0440\u0435\u0442\u0435 \u0442\u0435\u043C\u0443, \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0432\u0441\u0442\u0430\u043D\u0435\u0442 \u043D\u0430 \u043F\u0430\u0443\u0437\u0443 \u0434\u043E \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0439 \u0441\u043C\u0435\u043D\u044B.",
    two: "\u0414\u0435\u043D\u044C \u0438 \u043D\u043E\u0447\u044C",
    three: "\u0423\u0442\u0440\u043E, \u0432\u0435\u0447\u0435\u0440, \u043D\u043E\u0447\u044C",
    parts: "\u0427\u0430\u0441\u0442\u0438 \u0441\u0443\u0442\u043E\u043A",
    partsDesc: "\u0414\u0432\u0435 \u0447\u0430\u0441\u0442\u0438 \u0441\u0443\u0442\u043E\u043A \u0438\u043B\u0438 \u0442\u0440\u0438.",
    keep: "\u041E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u043A\u0443\u0449\u0443\u044E \u0442\u0435\u043C\u0443",
    computer: "\u042D\u0442\u043E\u0442 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440",
    computerZone: "\u042D\u0442\u043E\u0442 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440 ({zone})",
    paused: "\u041D\u0430 \u043F\u0430\u0443\u0437\u0435, \u043F\u043E\u0442\u043E\u043C\u0443 \u0447\u0442\u043E \u0432\u044B \u0432\u044B\u0431\u0440\u0430\u043B\u0438 {name}. \u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u0441\u044F \u0432 {time}.",
    until: "{part}: {name} \u0434\u043E {time}.",
    keeps: "{part}: \u0432\u043A\u043B\u044E\u0447\u0451\u043D\u043D\u0430\u044F \u0442\u0435\u043C\u0430 \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u0434\u043E {time}.",
    resumeNow: "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C \u0441\u0435\u0439\u0447\u0430\u0441",
    startsAt: "{part} \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0442\u0441\u044F \u0432",
    hours: "\u0427\u0430\u0441\u044B",
    minutes: "\u041C\u0438\u043D\u0443\u0442\u044B",
    themeOf: "\u0422\u0435\u043C\u0430: {part}",
    slot: "{part}: {name}",
    zone: "\u0427\u0430\u0441\u043E\u0432\u043E\u0439 \u043F\u043E\u044F\u0441",
    zoneDesc: "\u0421\u043B\u0435\u0434\u0443\u0435\u0442 \u0447\u0430\u0441\u0430\u043C \u044D\u0442\u043E\u0433\u043E \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0430, \u0435\u0441\u043B\u0438 \u0432\u044B \u043D\u0435 \u0432\u044B\u0431\u0435\u0440\u0435\u0442\u0435 \u0447\u0430\u0441\u043E\u0432\u043E\u0439 \u043F\u043E\u044F\u0441."
  },
  gallery: {
    sub: "\u0416\u0438\u0432\u044B\u0435 \u0442\u0435\u043C\u044B \u0434\u043B\u044F Hermes. \u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0442\u0435\u043C\u0443 \u0438\u043B\u0438 \u043E\u043F\u0438\u0448\u0438\u0442\u0435 \u043D\u0443\u0436\u043D\u044B\u0439 \u0432\u0438\u0434, \u0438 Hermes \u043D\u0430\u0440\u0438\u0441\u0443\u0435\u0442 \u043F\u0430\u043B\u0438\u0442\u0440\u0443 \u0438 \u0434\u0432\u0438\u0436\u0443\u0449\u0443\u044E\u0441\u044F \u0441\u0446\u0435\u043D\u0443 \u0437\u0430 \u0432\u0430\u0448\u0438\u043C\u0438 \u0447\u0430\u0442\u0430\u043C\u0438.",
    canPaint: "Hermes \u043C\u043E\u0436\u0435\u0442 \u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u043C\u044B",
    presetsOnly: "\u0412 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0444\u0438\u043B\u0435 \u0442\u043E\u043B\u044C\u043A\u043E \u0433\u043E\u0442\u043E\u0432\u044B\u0435 \u0442\u0435\u043C\u044B",
    connecting: "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435",
    settingsAria: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 Aether",
    describe: "\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u0442\u0435\u043C\u0443",
    placeholder: "\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u0442\u0435\u043C\u0443, \u0438 Hermes \u0435\u0451 \u043D\u0430\u0440\u0438\u0441\u0443\u0435\u0442. \u041D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u0435, \u043C\u0435\u0441\u0442\u043E, \u043F\u0430\u043B\u0438\u0442\u0440\u0430, \u0444\u0430\u043A\u0442\u0443\u0440\u0430...",
    make: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C",
    noAgent: "\u0410\u0433\u0435\u043D\u0442\u0441\u043A\u0430\u044F \u0447\u0430\u0441\u0442\u044C \u043D\u0435 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430 \u0432 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0444\u0438\u043B\u0435, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 Hermes \u043F\u043E\u043A\u0430 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u043D\u043E\u0432\u044B\u0435 \u0442\u0435\u043C\u044B. \u0413\u043E\u0442\u043E\u0432\u044B\u0435 \u0442\u0435\u043C\u044B \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442 \u0432 \u043B\u044E\u0431\u043E\u043C \u0441\u043B\u0443\u0447\u0430\u0435.",
    ideas: {
      sunset: "\u043C\u0435\u0434\u043B\u0435\u043D\u043D\u044B\u0439 \u0440\u0430\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0437\u0430\u043A\u0430\u0442 \u043D\u0430\u0434 \u043C\u043E\u0440\u0435\u043C",
      terminal: "\u043C\u043E\u0439 \u0442\u0435\u0440\u043C\u0438\u043D\u0430\u043B, \u043D\u043E \u044F\u043D\u0442\u0430\u0440\u043D\u044B\u0439 \u0438 \u0441 \u0434\u043E\u0436\u0434\u0451\u043C",
      space: "\u0433\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u043A\u043E\u0441\u043C\u043E\u0441, \u0442\u0438\u0445\u0438\u0435 \u0437\u0432\u0451\u0437\u0434\u044B, \u0441\u0438\u043D\u0438\u0439 \u0446\u0438\u0430\u043D\u043E\u0442\u0438\u043F",
      gold: "\u0441\u0443\u0441\u0430\u043B\u044C\u043D\u043E\u0435 \u0437\u043E\u043B\u043E\u0442\u043E \u043D\u0430 \u0447\u0451\u0440\u043D\u043E\u043C \u043C\u0440\u0430\u043C\u043E\u0440\u0435",
      tokyo: "\u0434\u043E\u0436\u0434\u043B\u0438\u0432\u044B\u0439 \u043D\u043E\u0447\u043D\u043E\u0439 \u0422\u043E\u043A\u0438\u043E, \u043D\u0435\u043E\u043D\u043E\u0432\u044B\u0435 \u043E\u0442\u0440\u0430\u0436\u0435\u043D\u0438\u044F",
      forest: "\u0442\u0438\u0445\u0438\u0439 \u043B\u0435\u0441 \u043D\u0430 \u0440\u0430\u0441\u0441\u0432\u0435\u0442\u0435, \u043C\u044F\u0433\u043A\u0438\u0439 \u043F\u043E\u043B\u0443\u0442\u043E\u043D"
    },
    yours: "\u0412\u0430\u0448\u0438 \u0442\u0435\u043C\u044B",
    yoursEmpty: "\u041F\u043E\u043A\u0430 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435\u0442. \u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u0442\u0435\u043C\u0443 \u0432\u044B\u0448\u0435, \u0441\u043A\u0430\u0436\u0438\u0442\u0435 Hermes, \u0447\u0435\u0433\u043E \u0445\u043E\u0442\u0438\u0442\u0435, \u0432 \u043B\u044E\u0431\u043E\u043C \u0447\u0430\u0442\u0435 \u0438\u043B\u0438 \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u0435 \u0446\u0432\u0435\u0442\u0430 \u0433\u043E\u0442\u043E\u0432\u043E\u0439 \u0442\u0435\u043C\u044B.",
    community: "\u041E\u0442 \u0434\u0440\u0443\u0433\u0438\u0445 \u0430\u0432\u0442\u043E\u0440\u043E\u0432",
    communityNote: "\u0422\u0435\u043C\u044B \u0438\u0437 \u0434\u0440\u0443\u0433\u0438\u0445 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044B\u0445 \u043F\u043B\u0430\u0433\u0438\u043D\u043E\u0432. \u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u0442\u0435\u043C\u0443, \u0447\u0442\u043E\u0431\u044B \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C\u0441\u044F \u043D\u0430 \u043D\u0435\u0451, \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u044C\u0442\u0435 \u0435\u0451 \u0430\u043A\u0446\u0435\u043D\u0442. \u041E\u043D\u0438 \u043E\u0441\u0442\u0430\u044E\u0442\u0441\u044F \u0440\u0430\u0431\u043E\u0442\u043E\u0439 \u0441\u0432\u043E\u0438\u0445 \u0430\u0432\u0442\u043E\u0440\u043E\u0432: \u0441\u0446\u0435\u043D\u044B \u0438 \u0441\u0442\u0438\u043B\u0438 \u043F\u0440\u0438\u043D\u0430\u0434\u043B\u0435\u0436\u0430\u0442 \u0438\u043C.",
    winter: "\u0417\u0438\u043C\u0430",
    presets: "\u0413\u043E\u0442\u043E\u0432\u044B\u0435 \u0442\u0435\u043C\u044B",
    turnOff: "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0444\u043E\u043D",
    motionSettings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F \u0438 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F",
    motionNote: "\u0414\u0432\u0438\u0436\u0435\u043D\u0438\u0435 \u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043D\u0430 \u043F\u0430\u0443\u0437\u0443, \u043F\u043E\u043A\u0430 Hermes \u0441\u043A\u0440\u044B\u0442, \u0438 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u0435\u0442 \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u0443\u044E \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0443 \u0443\u043C\u0435\u043D\u044C\u0448\u0435\u043D\u0438\u044F \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F.",
    applyTitle: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C {name}",
    customiseAria: "\u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C {name}",
    customiseTitle: "\u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u0430 \u0438 \u043E\u0442\u0434\u0435\u043B\u043A\u0443",
    deleteAria: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C {name}",
    switchTo: "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C\u0441\u044F \u043D\u0430 {name}",
    yourAccent: "\u0412\u0430\u0448 \u0430\u043A\u0446\u0435\u043D\u0442",
    by: "\u0430\u0432\u0442\u043E\u0440: {name}",
    byRecoloured: "\u0430\u0432\u0442\u043E\u0440: {name}, \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0448\u0435\u043D\u0430",
    byRecolouredYou: "\u0430\u0432\u0442\u043E\u0440: {name}, \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0448\u0435\u043D\u0430 \u0432\u0430\u043C\u0438",
    recolourAria: "\u041F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u0438\u0442\u044C {name}",
    recolourTitle: "\u041F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u0438\u0442\u044C \u0430\u043A\u0446\u0435\u043D\u0442",
    pageAria: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443 {by} \u0434\u043B\u044F {plugin}",
    pageTitle: "\u0421\u0442\u0440\u0430\u043D\u0438\u0446\u0430 {by}",
    deleteRecolour: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u044D\u0442\u0443 \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u043A\u0443"
  },
  editor: {
    title: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430: {name}",
    desc: "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u0435 \u043B\u044E\u0431\u043E\u0439 \u0446\u0432\u0435\u0442 \u0438\u043B\u0438 \u043E\u0442\u0434\u0435\u043B\u043A\u0443. Aether \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442 \u0442\u0435\u043A\u0441\u0442 \u0447\u0438\u0442\u0430\u0435\u043C\u044B\u043C \u043F\u043E\u0432\u0435\u0440\u0445 \u0434\u0432\u0438\u0436\u0443\u0449\u0435\u0439\u0441\u044F \u0441\u0446\u0435\u043D\u044B \u0438 \u0441\u043E\u043E\u0431\u0449\u0430\u0435\u0442, \u0447\u0442\u043E \u043F\u0440\u0438\u0448\u043B\u043E\u0441\u044C \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C.",
    needsAgent: "\u0414\u043B\u044F \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u043D\u0443\u0436\u043D\u0430 \u0430\u0433\u0435\u043D\u0442\u0441\u043A\u0430\u044F \u0447\u0430\u0441\u0442\u044C Aether \u0432 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0444\u0438\u043B\u0435 (Hermes Market \u0438\u043B\u0438 \u0412\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438, \u0437\u0430\u0442\u0435\u043C \u041F\u043B\u0430\u0433\u0438\u043D\u044B, Aether). \u0426\u0432\u0435\u0442\u0430 \u043C\u043E\u0436\u043D\u043E \u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u0443\u0436\u0435 \u0441\u0435\u0439\u0447\u0430\u0441; \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u0435\u0451, \u0447\u0442\u043E\u0431\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C.",
    checkFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u044D\u0442\u0438 \u0446\u0432\u0435\u0442\u0430.",
    saveFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0442\u0435\u043C\u0443.",
    readable: "\u0427\u0438\u0442\u0430\u0435\u0442\u0441\u044F \u043A\u0430\u043A \u0435\u0441\u0442\u044C: \u043D\u0438\u0447\u0435\u0433\u043E \u043C\u0435\u043D\u044F\u0442\u044C \u043D\u0435 \u043F\u0440\u0438\u0448\u043B\u043E\u0441\u044C.",
    extras: "\u0412 \u044D\u0442\u043E\u0439 \u0442\u0435\u043C\u0435",
    extraSnow: "\u0421\u043D\u0435\u0433 \u0438 \u0438\u043D\u0435\u0439",
    extraChatSnow: "\u0421\u043D\u0435\u0433 \u043D\u0430 \u043F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430",
    extraFrost: "\u0418\u043D\u0435\u0439 \u043D\u0430 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438",
    extraWeather: "\u041F\u043E\u0433\u043E\u0434\u0430",
    extraReactions: "\u0420\u0435\u0430\u043A\u0446\u0438\u0438",
    extraReactionsNote: "\u0420\u0435\u0430\u0433\u0438\u0440\u0443\u0435\u0442 \u043D\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0443, \u0432\u044B\u0437\u043E\u0432\u044B \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u0438 \u043E\u0442\u0432\u0435\u0442\u044B",
    extrasNote: "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F \u0441\u0440\u0430\u0437\u0443",
    checking: "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u0447\u0438\u0442\u0430\u0435\u043C\u043E\u0441\u0442\u044C...",
    name: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
    rollTitle: "\u041D\u043E\u0432\u044B\u0435 \u0446\u0432\u0435\u0442\u0430 \u0434\u043B\u044F {name} \u0438\u0437 \u043E\u0434\u043D\u043E\u0439 \u0446\u0432\u0435\u0442\u043E\u0432\u043E\u0439 \u0433\u0430\u0440\u043C\u043E\u043D\u0438\u0438, \u0441 \u0442\u0435\u043C\u0438 \u0436\u0435 \u0441\u0432\u0435\u0442\u043B\u044B\u043C\u0438 \u0438 \u0442\u0451\u043C\u043D\u044B\u043C\u0438 \u0442\u043E\u043D\u0430\u043C\u0438",
    roll: "\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0435 \u0446\u0432\u0435\u0442\u0430",
    harmonyNote: "{harmony}: \u0446\u0432\u0435\u0442\u0430 \u0432\u043E\u043A\u0440\u0443\u0433 \u043E\u0442\u0442\u0435\u043D\u043A\u0430 \xAB{hue}\xBB.",
    theme: "\u0422\u0435\u043C\u0430",
    background: "\u0424\u043E\u043D",
    accent: "\u0410\u043A\u0446\u0435\u043D\u0442",
    text: "\u0422\u0435\u043A\u0441\u0442",
    textAuto: "\u0422\u0435\u043A\u0441\u0442 (\u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438)",
    scene: "\u0421\u0446\u0435\u043D\u0430, \u043E\u0442 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0433\u043E \u043A \u044F\u0440\u043A\u043E\u043C\u0443",
    sceneColour: "\u0426\u0432\u0435\u0442 \u0441\u0446\u0435\u043D\u044B {n}",
    addScene: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0446\u0432\u0435\u0442 \u0441\u0446\u0435\u043D\u044B",
    pick: "{label}: \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0446\u0432\u0435\u0442",
    hue: "{label}: \u043E\u0442\u0442\u0435\u043D\u043E\u043A",
    hex: "{label}: \u0448\u0435\u0441\u0442\u043D\u0430\u0434\u0446\u0430\u0442\u0435\u0440\u0438\u0447\u043D\u043E\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435",
    remove: "\u0423\u0431\u0440\u0430\u0442\u044C: {label}",
    reset: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C",
    saving: "\u0421\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u043C...",
    update: "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
    save: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0438 \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
    custom: "{name} (\u0441\u0432\u043E\u044F)",
    withFinish: "{name}, {finish}",
    finish: "\u041E\u0442\u0434\u0435\u043B\u043A\u0430",
    size: "\u0420\u0430\u0437\u043C\u0435\u0440",
    finishSize: "\u0420\u0430\u0437\u043C\u0435\u0440 \u043E\u0442\u0434\u0435\u043B\u043A\u0438",
    pattern: "\u0423\u0437\u043E\u0440",
    ditherPattern: "\u0423\u0437\u043E\u0440 \u0440\u0430\u0441\u0442\u0440\u0430",
    finishes: {
      none: "\u0413\u043B\u0430\u0434\u043A\u0430\u044F",
      dither: "\u0420\u0430\u0441\u0442\u0440",
      halftone: "\u041F\u043E\u043B\u0443\u0442\u043E\u043D",
      ascii: "ASCII",
      braille: "\u0411\u0440\u0430\u0439\u043B\u044C",
      grain: "\u0417\u0435\u0440\u043D\u043E",
      scanlines: "\u0421\u0442\u0440\u043E\u043A\u0438 \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u043A\u0438",
      crt: "\u042D\u041B\u0422",
      glitch: "\u0413\u043B\u0438\u0442\u0447",
      pixel: "\u041F\u0438\u043A\u0441\u0435\u043B\u0438"
    },
    finishWords: {
      none: "\u0433\u043B\u0430\u0434\u043A\u0430\u044F",
      dither: "\u0440\u0430\u0441\u0442\u0440",
      halftone: "\u043F\u043E\u043B\u0443\u0442\u043E\u043D",
      ascii: "ASCII",
      braille: "\u0431\u0440\u0430\u0439\u043B\u044C",
      grain: "\u0437\u0435\u0440\u043D\u043E",
      scanlines: "\u0441\u0442\u0440\u043E\u043A\u0438 \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u043A\u0438",
      crt: "\u042D\u041B\u0422",
      glitch: "\u0433\u043B\u0438\u0442\u0447",
      pixel: "\u043F\u0438\u043A\u0441\u0435\u043B\u0438"
    },
    finishNotes: {
      none: "\u0413\u043B\u0430\u0434\u043A\u0438\u0439 \u0446\u0432\u0435\u0442.",
      dither: "\u0423\u043F\u043E\u0440\u044F\u0434\u043E\u0447\u0435\u043D\u043D\u044B\u0439 \u0440\u0430\u0441\u0442\u0440 (\u0411\u0430\u0439\u0435\u0440) \u0432 \u0446\u0432\u0435\u0442\u0430\u0445 \u0441\u0446\u0435\u043D\u044B, \u0447\u0451\u0442\u043A\u0438\u0435 \u043F\u0438\u043A\u0441\u0435\u043B\u0438.",
      halftone: "\u041F\u0435\u0447\u0430\u0442\u043D\u044B\u0435 \u0442\u043E\u0447\u043A\u0438, \u0440\u0430\u0437\u043C\u0435\u0440 \u043A\u043E\u0442\u043E\u0440\u044B\u0445 \u0437\u0430\u0432\u0438\u0441\u0438\u0442 \u043E\u0442 \u044F\u0440\u043A\u043E\u0441\u0442\u0438.",
      ascii: "\u0421\u0446\u0435\u043D\u0430, \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u044B\u043C\u0438 \u0441\u0438\u043C\u0432\u043E\u043B\u0430\u043C\u0438.",
      grain: "\u0413\u043B\u0430\u0434\u043A\u0438\u0439 \u0446\u0432\u0435\u0442 \u0441 \u043F\u043B\u0451\u043D\u043E\u0447\u043D\u044B\u043C \u0437\u0435\u0440\u043D\u043E\u043C.",
      braille: "\u0421\u0446\u0435\u043D\u0430, \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u0442\u043E\u0447\u043A\u0430\u043C\u0438 \u0411\u0440\u0430\u0439\u043B\u044F, \u0441 \u0440\u0430\u0441\u0442\u0440\u043E\u043C.",
      scanlines: "\u0413\u043B\u0430\u0434\u043A\u0438\u0439 \u0446\u0432\u0435\u0442 \u0441\u043E \u0441\u0442\u0440\u043E\u043A\u0430\u043C\u0438 \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u043A\u0438.",
      crt: "\u0421\u0442\u0430\u0440\u044B\u0439 \u043C\u043E\u043D\u0438\u0442\u043E\u0440: \u0441\u0442\u0440\u043E\u043A\u0438 \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u043A\u0438, \u043B\u044E\u043C\u0438\u043D\u043E\u0444\u043E\u0440\u043D\u0430\u044F \u043C\u0430\u0441\u043A\u0430, \u0446\u0432\u0435\u0442\u043D\u044B\u0435 \u043E\u0440\u0435\u043E\u043B\u044B, \u0432\u044B\u043F\u0443\u043A\u043B\u043E\u0435 \u0441\u0442\u0435\u043A\u043B\u043E.",
      glitch: "\u0427\u0438\u0441\u0442\u043E, \u0441 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u043C\u0438 \u0441\u0431\u043E\u044F\u043C\u0438 \u0441\u0438\u0433\u043D\u0430\u043B\u0430 \u043A\u0430\u0436\u0434\u044B\u0435 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0441\u0435\u043A\u0443\u043D\u0434.",
      pixel: "\u041A\u0440\u0443\u043F\u043D\u044B\u0435 \u043C\u043E\u0437\u0430\u0438\u0447\u043D\u044B\u0435 \u043F\u0438\u043A\u0441\u0435\u043B\u0438 \u0431\u0435\u0437 \u0440\u0430\u0441\u0442\u0440\u0430."
    },
    patterns: {
      bayer2: "\u0411\u0430\u0439\u0435\u0440 2",
      bayer4: "\u0411\u0430\u0439\u0435\u0440 4",
      bayer8: "\u0411\u0430\u0439\u0435\u0440 8",
      noise: "\u0421\u0438\u043D\u0438\u0439 \u0448\u0443\u043C"
    },
    harmonies: {
      analogous: "\u0410\u043D\u0430\u043B\u043E\u0433\u043E\u0432\u0430\u044F",
      complementary: "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F",
      split: "\u0420\u0430\u0441\u0449\u0435\u043F\u043B\u0451\u043D\u043D\u0430\u044F \u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F",
      triadic: "\u0422\u0440\u0438\u0430\u0434\u0430",
      monochrome: "\u041C\u043E\u043D\u043E\u0445\u0440\u043E\u043C\u043D\u0430\u044F"
    },
    hues: {
      pink: "\u0440\u043E\u0437\u043E\u0432\u044B\u0439",
      red: "\u043A\u0440\u0430\u0441\u043D\u044B\u0439",
      orange: "\u043E\u0440\u0430\u043D\u0436\u0435\u0432\u044B\u0439",
      gold: "\u0437\u043E\u043B\u043E\u0442\u043E\u0439",
      yellow: "\u0436\u0451\u043B\u0442\u044B\u0439",
      green: "\u0437\u0435\u043B\u0451\u043D\u044B\u0439",
      teal: "\u0441\u0438\u043D\u0435-\u0437\u0435\u043B\u0451\u043D\u044B\u0439",
      cyan: "\u0433\u043E\u043B\u0443\u0431\u043E\u0439",
      blue: "\u0441\u0438\u043D\u0438\u0439",
      violet: "\u0444\u0438\u043E\u043B\u0435\u0442\u043E\u0432\u044B\u0439",
      magenta: "\u043F\u0443\u0440\u043F\u0443\u0440\u043D\u044B\u0439"
    }
  },
  recolour: {
    title: "\u041F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u043A\u0430: {name}",
    experimental: "\u042D\u043A\u0441\u043F\u0435\u0440\u0438\u043C\u0435\u043D\u0442\u0430\u043B\u044C\u043D\u043E",
    experimentalTitle: "\u041F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u043A\u0430 \u0442\u0435\u043C \u0434\u0440\u0443\u0433\u0438\u0445 \u0430\u0432\u0442\u043E\u0440\u043E\u0432 \u043F\u043E\u043A\u0430 \u044D\u043A\u0441\u043F\u0435\u0440\u0438\u043C\u0435\u043D\u0442\u0430\u043B\u044C\u043D\u0430\u044F",
    desc: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u0430\u043A\u0446\u0435\u043D\u0442 \u0434\u043B\u044F \u043A\u043D\u043E\u043F\u043E\u043A, \u0441\u0441\u044B\u043B\u043E\u043A \u0438 \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u044F. \u0412\u0441\u0451 \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u043E\u0435 \u043E\u0441\u0442\u0430\u043D\u0435\u0442\u0441\u044F \u0442\u0430\u043A\u0438\u043C, \u043A\u0430\u043A \u0441\u0434\u0435\u043B\u0430\u043B \u0430\u0432\u0442\u043E\u0440, \u0430 \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435. \u041F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u043A\u0430 \u0442\u0435\u043C \u0434\u0440\u0443\u0433\u0438\u0445 \u0430\u0432\u0442\u043E\u0440\u043E\u0432 \u043F\u043E\u043A\u0430 \u044D\u043A\u0441\u043F\u0435\u0440\u0438\u043C\u0435\u043D\u0442\u0430\u043B\u044C\u043D\u0430\u044F: \u0435\u0441\u043B\u0438 \u0447\u0442\u043E-\u0442\u043E \u0432\u044B\u0433\u043B\u044F\u0434\u0438\u0442 \u043D\u0435 \u0442\u0430\u043A, \u0443\u0434\u0430\u043B\u0438\u0442\u0435 \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u043A\u0443, \u0447\u0442\u043E\u0431\u044B \u0432\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u0443.",
    accents: "\u0426\u0432\u0435\u0442\u0430 \u0430\u043A\u0446\u0435\u043D\u0442\u0430",
    any: "\u041B\u044E\u0431\u043E\u0439 \u0446\u0432\u0435\u0442",
    chooseAny: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u043B\u044E\u0431\u043E\u0439 \u0446\u0432\u0435\u0442 \u0430\u043A\u0446\u0435\u043D\u0442\u0430",
    button: "\u041A\u043D\u043E\u043F\u043A\u0430",
    link: "\u0412\u044B\u0434\u0435\u043B\u0435\u043D\u043D\u0430\u044F \u0441\u0441\u044B\u043B\u043A\u0430",
    own: "\u042D\u0442\u043E \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u0430\u043A\u0446\u0435\u043D\u0442 \u0442\u0435\u043C\u044B {name}.",
    showing: "\u0412 \u043E\u043A\u043D\u0435 \u043F\u043E\u0437\u0430\u0434\u0438 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u0430 \u0442\u0435\u043C\u0430 {name} \u0441 \u0430\u043A\u0446\u0435\u043D\u0442\u043E\u043C \xAB{colour}\xBB.",
    pickToSee: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0446\u0432\u0435\u0442, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0441 \u043D\u0438\u043C \u0442\u0435\u043C\u0443 {name}.",
    save: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0438 \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C",
    swatches: {
      mono: "\u041C\u043E\u043D\u043E",
      green: "\u0417\u0435\u043B\u0451\u043D\u044B\u0439 GitHub",
      cyan: "\u041A\u0438\u0431\u0435\u0440-\u0433\u043E\u043B\u0443\u0431\u043E\u0439",
      blue: "\u0421\u0438\u043D\u0438\u0439 Nous",
      violet: "\u0423\u043B\u044C\u0442\u0440\u0430\u0444\u0438\u043E\u043B\u0435\u0442",
      pink: "\u0420\u043E\u0437\u043E\u0432\u044B\u0439 \u0411\u0430\u0440\u0431\u0438",
      red: "\u042D\u043B\u0435\u043A\u0442\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043A\u0440\u0430\u0441\u043D\u044B\u0439",
      orange: "\u0421\u0438\u0433\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u043E\u0440\u0430\u043D\u0436\u0435\u0432\u044B\u0439"
    }
  },
  agent: {
    applied: "\u041F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u043E \u0432 \u043E\u043A\u043D\u0435 Hermes Desktop, \u0433\u0434\u0435 \u043E\u0442\u043A\u0440\u044B\u0442 \u044D\u0442\u043E\u0442 \u0447\u0430\u0442.",
    pending: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E. \u042D\u0442\u043E\u0442 \u0447\u0430\u0442 \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u0442 \u043D\u0438 \u0432 \u043E\u0434\u043D\u043E\u043C \u043E\u043A\u043D\u0435 Hermes Desktop, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 Hermes Desktop \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442 \u0442\u0435\u043C\u0443 \u043F\u0440\u0438 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u043C \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0438 \u043A \u044D\u0442\u043E\u043C\u0443 \u043F\u0440\u043E\u0444\u0438\u043B\u044E.",
    list: "\u0422\u0435\u043C\u044B Aether (\u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C: /aether <name>, \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C: /aether off):",
    offChoice: "\u0412\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u043F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0435\u0439 \u0442\u0435\u043C\u0435",
    pick: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0436\u0438\u0432\u0443\u044E \u0442\u0435\u043C\u0443",
    usage: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u0435: /aether <name> | /aether off | /aether list | /aether schedule. \u0418\u043B\u0438 \u043F\u0440\u043E\u0441\u0442\u043E \u043F\u043E\u043F\u0440\u043E\u0441\u0438\u0442\u0435 Hermes \u043E \u043D\u0443\u0436\u043D\u043E\u043C \u0432\u0438\u0434\u0435.",
    scheduleUsage: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u0435: /aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "\u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u044D\u0442\u043E\u0442 \u0447\u0430\u0442 \u0432 Hermes Desktop, \u0447\u0442\u043E\u0431\u044B \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C.",
    scheduleOpen: "\u0420\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C \u043E\u0442\u043A\u0440\u044B\u0442\u043E \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 Aether.",
    scheduleOn: "\u0420\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E.",
    scheduleOff: "\u0420\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E.",
    scheduleResume: "\u0420\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0442\u0435\u043C \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0435\u043D\u043E.",
    offLive: "\u0424\u043E\u043D Aether \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D.",
    offPending: "Hermes Desktop \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442 \u0444\u043E\u043D, \u043A\u043E\u0433\u0434\u0430 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0441\u044F.",
    unknown: "\u0422\u0435\u043C\u044B Aether \u0441 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435\u043C {name} \u043D\u0435\u0442. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 /aether list.",
    themeSet: "Aether: {name}.",
    notes: {
      text: "\u0422\u0435\u043A\u0441\u0442",
      mutedText: "\u0412\u0442\u043E\u0440\u043E\u0441\u0442\u0435\u043F\u0435\u043D\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442",
      accentName: "\u0410\u043A\u0446\u0435\u043D\u0442",
      lightened: "{name}: \u043E\u0441\u0432\u0435\u0442\u043B\u0451\u043D \u0441 {old} \u0434\u043E {new}, \u0447\u0442\u043E\u0431\u044B \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0447\u0438\u0442\u0430\u0435\u043C\u044B\u043C \u043D\u0430 \u0444\u043E\u043D\u0435 ({ratio}:1).",
      darkened: "{name}: \u0437\u0430\u0442\u0435\u043C\u043D\u0451\u043D \u0441 {old} \u0434\u043E {new}, \u0447\u0442\u043E\u0431\u044B \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0447\u0438\u0442\u0430\u0435\u043C\u044B\u043C \u043D\u0430 \u0444\u043E\u043D\u0435 ({ratio}:1).",
      accentLightened: "{name}: \u043E\u0441\u0432\u0435\u0442\u043B\u0451\u043D \u0441 {old} \u0434\u043E {new}, \u0447\u0442\u043E\u0431\u044B \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0437\u0430\u043C\u0435\u0442\u043D\u044B\u043C \u043D\u0430 \u0444\u043E\u043D\u0435 ({ratio}:1).",
      accentDarkened: "{name}: \u0437\u0430\u0442\u0435\u043C\u043D\u0451\u043D \u0441 {old} \u0434\u043E {new}, \u0447\u0442\u043E\u0431\u044B \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0437\u0430\u043C\u0435\u0442\u043D\u044B\u043C \u043D\u0430 \u0444\u043E\u043D\u0435 ({ratio}:1).",
      backgroundDarker: "\u0424\u043E\u043D \u0437\u0430\u0442\u0435\u043C\u043D\u0451\u043D \u0441 {old} \u0434\u043E {new}: \u043D\u0430 \u0441\u0440\u0435\u0434\u043D\u0435\u043C \u0442\u043E\u043D\u0435 \u0442\u0435\u043A\u0441\u0442 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0447\u0438\u0442\u0430\u0435\u043C\u044B\u043C. \u041E\u0442\u0442\u0435\u043D\u043E\u043A \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D.",
      backgroundLighter: "\u0424\u043E\u043D \u043E\u0441\u0432\u0435\u0442\u043B\u0451\u043D \u0441 {old} \u0434\u043E {new}: \u043D\u0430 \u0441\u0440\u0435\u0434\u043D\u0435\u043C \u0442\u043E\u043D\u0435 \u0442\u0435\u043A\u0441\u0442 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0447\u0438\u0442\u0430\u0435\u043C\u044B\u043C. \u041E\u0442\u0442\u0435\u043D\u043E\u043A \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D.",
      glass: "\u0421\u0442\u0435\u043A\u043B\u043E \u043D\u0430\u0434 \u0441\u0446\u0435\u043D\u043E\u0439 \u0441\u0442\u0430\u043B\u043E \u0447\u0443\u0442\u044C \u043F\u043B\u043E\u0442\u043D\u0435\u0435 ({old} \u0434\u043E {new}), \u0447\u0442\u043E\u0431\u044B \u0442\u0435\u043A\u0441\u0442 \u0447\u0438\u0442\u0430\u043B\u0441\u044F \u043D\u0430\u0434 \u0435\u0451 \u0441\u0430\u043C\u043E\u0439 \u044F\u0440\u043A\u043E\u0439 \u0447\u0430\u0441\u0442\u044C\u044E ({ratio}:1).",
      softened: "\u0421\u0446\u0435\u043D\u0430 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u044F\u0440\u043A\u0430\u044F, \u0447\u0442\u043E\u0431\u044B \u0442\u0435\u043A\u0441\u0442 \u043D\u0430\u0434 \u043D\u0435\u0439 \u043E\u0441\u0442\u0430\u0432\u0430\u043B\u0441\u044F \u0447\u0438\u0442\u0430\u0435\u043C\u044B\u043C, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0441\u0442\u0435\u043A\u043B\u043E \u043C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u043E \u043F\u043B\u043E\u0442\u043D\u043E\u0435, \u0430 \u0446\u0432\u0435\u0442\u0430 \u0441\u0446\u0435\u043D\u044B \u0441\u043C\u044F\u0433\u0447\u0435\u043D\u044B \u043D\u0430 {percent} % \u0432 \u0441\u0442\u043E\u0440\u043E\u043D\u0443 \u0444\u043E\u043D\u0430.",
      presetName: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E \u043A\u0430\u043A {name}: {preset} \u044D\u0442\u043E \u0433\u043E\u0442\u043E\u0432\u0430\u044F \u0442\u0435\u043C\u0430, \u0430 \u0433\u043E\u0442\u043E\u0432\u044B\u0435 \u0442\u0435\u043C\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442 \u0441\u0432\u043E\u0438 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F.",
      textPicked: "\u0426\u0432\u0435\u0442 \u0442\u0435\u043A\u0441\u0442\u0430 \u043F\u043E\u0434\u043E\u0431\u0440\u0430\u043D \u043F\u043E\u0434 \u043D\u043E\u0432\u044B\u0439 \u0444\u043E\u043D.",
      calmest: "\u0421\u0430\u043C\u044B\u0439 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439 \u0446\u0432\u0435\u0442 \u0441\u0446\u0435\u043D\u044B \u0442\u0435\u043F\u0435\u0440\u044C \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442 \u0441 \u043D\u043E\u0432\u044B\u043C \u0444\u043E\u043D\u043E\u043C."
    }
  },
  presets: {
    "aether-olympus": "\u0425\u0440\u0430\u043C \u043D\u0430\u0434 \u043E\u0431\u043B\u0430\u043A\u0430\u043C\u0438, \u0435\u0433\u043E \u043A\u0440\u044B\u0448\u0430 \u043F\u043E\u0434\u043D\u044F\u0442\u0430 \u0441\u0432\u0435\u0442\u043E\u043C \u0433\u0440\u0430\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E\u0433\u043E \u0441\u043E\u043B\u043D\u0446\u0430, \u0432 \u0441\u0438\u043D\u0435\u043C \u0446\u0432\u0435\u0442\u0435 Nous \u0438 \u0437\u043E\u043B\u043E\u0442\u0435",
    "aether-cyanotype": "\u0421\u0438\u043D\u0438\u0435 \u0447\u0435\u0440\u043D\u0438\u043B\u0430 Nous, \u043F\u0440\u043E\u0441\u0442\u0443\u043F\u0430\u044E\u0449\u0438\u0435 \u0441\u043A\u0432\u043E\u0437\u044C \u0431\u0443\u043C\u0430\u0433\u0443 \u0442\u043E\u0447\u043A\u0430\u043C\u0438, \u043F\u043B\u044B\u0432\u0443\u0442, \u043A\u0430\u043A \u0441\u043D\u0438\u043C\u043E\u043A, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u0435\u0449\u0451 \u043F\u0440\u043E\u044F\u0432\u043B\u044F\u0435\u0442\u0441\u044F",
    "aether-aether": "\u041F\u043E\u043B\u044F\u0440\u043D\u043E\u0435 \u0441\u0438\u044F\u043D\u0438\u0435 \u0430\u0440\u043A\u043E\u0439 \u043D\u0430\u0434 \u0437\u0430\u0441\u043D\u0435\u0436\u0435\u043D\u043D\u044B\u043C\u0438 \u0432\u0435\u0440\u0448\u0438\u043D\u0430\u043C\u0438, \u043E\u0442\u0440\u0430\u0436\u0451\u043D\u043D\u043E\u0435 \u0432 \u0442\u0438\u0445\u043E\u043C \u0433\u043E\u0440\u043D\u043E\u043C \u043E\u0437\u0435\u0440\u0435",
    "aether-alpenglow": "\u0425\u0440\u0435\u0431\u0442\u044B \u0442\u0430\u044E\u0442 \u0432 \u0444\u0438\u043E\u043B\u0435\u0442\u043E\u0432\u044B\u0445 \u0441\u0443\u043C\u0435\u0440\u043A\u0430\u0445, \u043C\u0435\u0436\u0434\u0443 \u043D\u0438\u043C\u0438 \u043F\u043B\u044B\u0432\u0451\u0442 \u0442\u0443\u043C\u0430\u043D \u0434\u043E\u043B\u0438\u043D",
    "aether-event-horizon": "\u0427\u0451\u0440\u043D\u0430\u044F \u0434\u044B\u0440\u0430 \u0432 \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u043C \u0441\u0432\u0435\u0442\u0435: \u0434\u0438\u0441\u043A, \u0438\u0437\u043E\u0433\u043D\u0443\u0442\u044B\u0439 \u0432 \u043F\u044B\u043B\u0430\u044E\u0449\u0435\u0435 \u043A\u043E\u043B\u044C\u0446\u043E",
    "aether-earthrise": "\u0420\u0430\u0441\u0441\u0432\u0435\u0442 \u043D\u0430\u0434 \u043A\u0440\u0430\u0435\u043C \u043C\u0438\u0440\u0430, \u043E\u0433\u043D\u0438 \u0433\u043E\u0440\u043E\u0434\u043E\u0432 \u043D\u0430 \u043D\u043E\u0447\u043D\u043E\u0439 \u0441\u0442\u043E\u0440\u043E\u043D\u0435",
    "aether-selene": "\u041F\u043E\u043B\u043D\u0430\u044F \u043B\u0443\u043D\u0430 \u0441\u0442\u0435\u043B\u0435\u0442 \u0434\u043E\u0440\u043E\u0436\u043A\u0443 \u0441\u0432\u0435\u0442\u0430 \u043F\u043E \u0442\u0438\u0445\u043E\u043C\u0443 \u043D\u043E\u0447\u043D\u043E\u043C\u0443 \u043C\u043E\u0440\u044E",
    "aether-mirage": "\u0414\u044E\u043D\u044B \u0432 \u0437\u043E\u043B\u043E\u0442\u043E\u0439 \u0447\u0430\u0441, \u0432\u0435\u0442\u0435\u0440 \u0441\u0440\u044B\u0432\u0430\u0435\u0442 \u043F\u0435\u0441\u043E\u043A \u0441 \u0438\u0445 \u0433\u0440\u0435\u0431\u043D\u0435\u0439",
    "aether-above-the-clouds": "\u041C\u043E\u0440\u0435 \u043E\u0431\u043B\u0430\u043A\u043E\u0432 \u043D\u0430 \u0440\u0430\u0441\u0441\u0432\u0435\u0442\u0435, \u043A\u0430\u043A \u0438\u0437 \u0438\u043B\u043B\u044E\u043C\u0438\u043D\u0430\u0442\u043E\u0440\u0430",
    "aether-after-hours": "\u041D\u0435\u043E\u043D\u043E\u0432\u044B\u0439 \u0433\u043E\u0440\u043E\u0434 \u043F\u043E\u0434 \u0434\u043E\u0436\u0434\u0451\u043C, \u0435\u0433\u043E \u043E\u043A\u043D\u0430 \u043E\u0442\u0440\u0430\u0436\u0430\u044E\u0442\u0441\u044F \u0432 \u043C\u043E\u043A\u0440\u043E\u0439 \u0443\u043B\u0438\u0446\u0435",
    "aether-hanami": "\u0412\u0435\u0442\u0432\u0438 \u0441\u0430\u043A\u0443\u0440\u044B \u043D\u0430\u0434 \u0433\u043E\u043B\u043E\u0432\u043E\u0439 \u0438 \u043B\u0435\u043F\u0435\u0441\u0442\u043A\u0438, \u043F\u043B\u044B\u0432\u0443\u0449\u0438\u0435 \u0432 \u0432\u0435\u0441\u0435\u043D\u043D\u0435\u043C \u0441\u0432\u0435\u0442\u0435",
    "aether-helios": "\u041F\u043E\u043B\u043E\u0441\u0430\u0442\u043E\u0435 \u0441\u043E\u043B\u043D\u0446\u0435 \u043D\u0430\u0434 \u0431\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u043E\u0439 \u0441\u0435\u0442\u043A\u043E\u0439, \u0432 \u0440\u0430\u0441\u0442\u0440\u0435, \u043A\u0430\u043A \u0443 \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u0438\u0433\u0440\u043E\u0432\u043E\u0433\u043E \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0430",
    "aether-talaria": "\u0421\u0435\u0440\u0435\u0431\u0440\u044F\u043D\u044B\u0435 \u043A\u0440\u044B\u043B\u044C\u044F \u043D\u0430 \u043F\u043E\u043B\u043D\u043E\u0439 \u0441\u043A\u043E\u0440\u043E\u0441\u0442\u0438 \u043D\u0430\u0434 \u043C\u043E\u0440\u0435\u043C \u043E\u0431\u043B\u0430\u043A\u043E\u0432, \u0432\u0435\u0442\u0435\u0440 \u0432\u044B\u0440\u044B\u0432\u0430\u0435\u0442 \u043F\u0435\u0440\u044C\u044F",
    "aether-styx": "\u0422\u0451\u043C\u043D\u044B\u0435 \u043A\u043E\u043D\u0442\u0443\u0440\u044B \u0440\u0435\u043A\u0438 \u043C\u0435\u0434\u043B\u0435\u043D\u043D\u043E \u043F\u043B\u044B\u0432\u0443\u0442, Hermes \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u043F\u0443\u0442\u044C \u043D\u0430 \u0442\u0443 \u0441\u0442\u043E\u0440\u043E\u043D\u0443",
    "aether-phosphor": "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u044F\u043D\u0442\u0430\u0440\u043D\u044B\u0439 \u0442\u0435\u0440\u043C\u0438\u043D\u0430\u043B Hermes \u0441 \u0434\u043E\u0436\u0434\u0451\u043C \u0438\u0437 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u044B\u0445 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432",
    "aether-caduceus-gold": "\u0418\u0441\u043A\u0440\u044B \u043F\u043E\u0434\u043D\u0438\u043C\u0430\u044E\u0442\u0441\u044F \u0432 \u0437\u043E\u043B\u043E\u0442\u0435 \u0438 \u0431\u0440\u043E\u043D\u0437\u0435 \u0437\u043D\u0430\u043C\u0435\u043D\u0438 Hermes, \u043F\u0438\u043A\u0441\u0435\u043B\u044C\u043D\u044B\u0439 \u0440\u0430\u0441\u0442\u0440",
    "aether-folio": "\u0413\u043E\u0440\u044B \u043E\u0434\u043D\u043E\u0431\u0438\u0442\u043D\u044B\u043C\u0438 \u0447\u0435\u0440\u043D\u0438\u043B\u0430\u043C\u0438 \u043D\u0430 \u0431\u0443\u043C\u0430\u0433\u0435, \u043A\u0430\u043A \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043F\u043E\u043B\u0435\u0432\u043E\u0433\u043E \u0434\u043D\u0435\u0432\u043D\u0438\u043A\u0430",
    "aether-pocket": "\u041B\u0443\u043D\u043D\u043E\u0435 \u043C\u043E\u0440\u0435 \u0432 \u0447\u0435\u0442\u044B\u0440\u0451\u0445 \u043E\u0442\u0442\u0435\u043D\u043A\u0430\u0445 \u0437\u0435\u043B\u0451\u043D\u043E\u0433\u043E \u043F\u043E\u0440\u0442\u0430\u0442\u0438\u0432\u043D\u043E\u0439 \u043A\u043E\u043D\u0441\u043E\u043B\u0438, \u043A\u0440\u0443\u043F\u043D\u043E \u0438 \u043D\u043E\u0441\u0442\u0430\u043B\u044C\u0433\u0438\u0447\u043D\u043E",
    "aether-solstice": "\u0421\u0430\u043C\u0430\u044F \u0434\u043B\u0438\u043D\u043D\u0430\u044F \u043D\u043E\u0447\u044C \u043D\u0430 \u041E\u043B\u0438\u043C\u043F\u0435 \u0432 \u0442\u0451\u043C\u043D\u043E-\u0441\u0438\u043D\u0435\u043C \u0446\u0432\u0435\u0442\u0435 Hermes: \u0441\u043D\u0435\u0433 \u043D\u0430 \u0445\u0440\u0430\u043C\u0435, \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u0442\u0441\u044F \u043F\u0435\u0440\u0432\u043E\u0435 \u0437\u043E\u043B\u043E\u0442\u043E \u0441\u043E\u043B\u043D\u0446\u0430",
    "aether-hestia": "\u041E\u0433\u043E\u043D\u044C \u0431\u043E\u0433\u0438\u043D\u0438 \u0434\u043E\u043C\u0430\u0448\u043D\u0435\u0433\u043E \u043E\u0447\u0430\u0433\u0430 \u0432 \u043A\u0430\u043C\u0435\u043D\u043D\u043E\u043C \u043E\u0447\u0430\u0433\u0435, \u0442\u0451\u043F\u043B\u044B\u0439 \u0441\u0432\u0435\u0442 \u043D\u0430 \u043A\u0438\u0440\u043F\u0438\u0447\u0435, \u0438\u043D\u0435\u0439 \u043D\u0430 \u0441\u0442\u0451\u043A\u043B\u0430\u0445",
    "aether-boreas": "\u0421\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u0432\u0435\u0442\u0435\u0440 \u043D\u0430\u0434 \u0445\u0440\u0435\u0431\u0442\u0430\u043C\u0438: \u043C\u0435\u0442\u0435\u043B\u044C \u0447\u0435\u0440\u043D\u0438\u043B\u0430\u043C\u0438 \u0438 \u0431\u043B\u0435\u0434\u043D\u043E\u0439 \u0441\u0438\u043D\u0435\u0432\u043E\u0439 \u043D\u0430 \u0431\u0443\u043C\u0430\u0433\u0435",
    "aether-hyperborea": "\u0417\u0435\u043C\u043B\u044F \u0437\u0430 \u0441\u0435\u0432\u0435\u0440\u043D\u044B\u043C \u0432\u0435\u0442\u0440\u043E\u043C: \u043F\u043E\u043B\u044F\u0440\u043D\u043E\u0435 \u0441\u0438\u044F\u043D\u0438\u0435 \u0442\u0440\u0435\u043C\u044F \u0437\u0430\u043D\u0430\u0432\u0435\u0441\u044F\u043C\u0438 \u043D\u0430\u0434 \u0441\u043D\u0435\u0436\u043D\u044B\u043C \u043F\u043E\u043B\u0435\u043C \u0438 \u0433\u0440\u0435\u0431\u043D\u0435\u043C \u0441\u043E\u0441\u0435\u043D",
    "aether-saturnalia": "\u0421\u043E\u0447\u0435\u043B\u044C\u043D\u0438\u043A: \u0451\u043B\u043A\u0430 \u0432 \u043E\u0433\u043D\u044F\u0445 \u0441\u043E \u0437\u0432\u0435\u0437\u0434\u043E\u0439 \u0438 \u043F\u043E\u0434\u0430\u0440\u043A\u0430\u043C\u0438, \u0437\u0430\u0441\u043D\u0435\u0436\u0435\u043D\u043D\u044B\u0435 \u043A\u0440\u044B\u0448\u0438 \u0438 \u0441\u0430\u043D\u0438 \u043D\u0430 \u0444\u043E\u043D\u0435 \u043B\u0443\u043D\u044B \u043F\u0440\u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0435",
    "aether-kairos": "\u041F\u043E\u043B\u043D\u043E\u0447\u044C \u043D\u0430\u0434 \u0433\u043E\u0440\u043E\u0434\u043E\u043C \u0445\u0440\u0430\u043C\u043E\u0432, \u0444\u0435\u0439\u0435\u0440\u0432\u0435\u0440\u043A \u0432 \u043D\u0443\u0436\u043D\u044B\u0439 \u043C\u043E\u043C\u0435\u043D\u0442, \u0432 \u043A\u0430\u043D\u0443\u043D \u041D\u043E\u0432\u043E\u0433\u043E \u0433\u043E\u0434\u0430",
    "aether-pocket-winter": "\u0421\u043D\u0435\u0433 \u0432 \u0447\u0435\u0442\u044B\u0440\u0451\u0445 \u043E\u0442\u0442\u0435\u043D\u043A\u0430\u0445 \u0437\u0435\u043B\u0451\u043D\u043E\u0433\u043E \u043F\u043E\u0440\u0442\u0430\u0442\u0438\u0432\u043D\u043E\u0439 \u043A\u043E\u043D\u0441\u043E\u043B\u0438, \u0441\u043E\u0441\u043D\u044B \u0438 \u043D\u0438\u0437\u043A\u0430\u044F \u043B\u0443\u043D\u0430",
    "aether-evergreen-folio": "\u0421\u043E\u0441\u043D\u043E\u0432\u0430\u044F \u0440\u043E\u0449\u0430 \u043C\u044F\u0433\u043A\u0438\u043C\u0438 \u0437\u0435\u043B\u0451\u043D\u044B\u043C\u0438 \u0447\u0435\u0440\u043D\u0438\u043B\u0430\u043C\u0438 \u043D\u0430 \u0442\u0451\u043F\u043B\u043E\u0439 \u0431\u0443\u043C\u0430\u0433\u0435, \u0445\u0438\u0436\u0438\u043D\u0430 \u043D\u0430 \u043E\u043F\u0443\u0448\u043A\u0435, \u043A\u0430\u043A \u0437\u0438\u043C\u043D\u0438\u0439 \u043F\u043E\u043B\u0435\u0432\u043E\u0439 \u0434\u043D\u0435\u0432\u043D\u0438\u043A"
  }
};

// locales/zh.json
var zh_default = {
  common: {
    on: "\u5F00",
    off: "\u5173",
    undo: "\u64A4\u9500",
    apply: "\u5E94\u7528",
    gallery: "\u4E3B\u9898\u5E93",
    cancel: "\u53D6\u6D88",
    resume: "\u7EE7\u7EED",
    settings: "\u8BBE\u7F6E",
    customise: "\u81EA\u5B9A\u4E49",
    onNow: "\u4F7F\u7528\u4E2D",
    delete: "\u5220\u9664"
  },
  parts: {
    morning: "\u65E9\u6668",
    evening: "\u508D\u665A",
    night: "\u591C\u665A"
  },
  chip: {
    aria: "Aether \u4E3B\u9898\uFF1A{name}",
    allSettings: "\u6240\u6709 Aether \u8BBE\u7F6E",
    paused: "\u65F6\u95F4\u8868\u5DF2\u6682\u505C\uFF0C\u76F4\u5230 {time}",
    next: "{time} \u5207\u6362\u5230{part}\u4E3B\u9898"
  },
  notice: {
    isOn: "\u5DF2\u542F\u7528 {name}",
    motion: "\u52A8\u6001\uFF1A{mode}",
    inComposer: "\u4F60\u7684\u8BF7\u6C42\u5DF2\u653E\u8FDB\u8F93\u5165\u6846\uFF1A\u6309 Enter \u53D1\u9001\u7ED9 Hermes\u3002"
  },
  appearance: {
    title: "\u52A8\u6001\u4E3B\u9898",
    isOn: "\u6B63\u5728\u4F7F\u7528 {name}\u3002",
    desc: "\u6765\u81EA Aether \u7684\u52A8\u753B\u573A\u666F\uFF0C\u4E5F\u53EF\u4EE5\u8BA9 Hermes \u4E3A\u4F60\u7ED8\u5236\u4E13\u5C5E\u4E3B\u9898\u3002",
    open: "\u6253\u5F00\u4E3B\u9898\u5E93",
    motion: "\u52A8\u6001"
  },
  palette: {
    gallery: "Aether\uFF1A\u6253\u5F00\u4E3B\u9898\u5E93",
    off: "Aether\uFF1A\u5173\u95ED\u80CC\u666F",
    motion: "Aether\uFF1A\u5207\u6362\u52A8\u6001\uFF08\u5B8C\u6574\u3001\u67D4\u548C\u3001\u9759\u6B62\uFF09",
    schedule: "Aether\uFF1A\u4E3B\u9898\u65F6\u95F4\u8868...",
    resume: "Aether\uFF1A\u7EE7\u7EED\u4E3B\u9898\u65F6\u95F4\u8868",
    describe: "Aether\uFF1A\u63CF\u8FF0\u4E00\u4E2A\u65B0\u4E3B\u9898..."
  },
  prompt: {
    make: "\u4E3A Hermes Desktop \u505A\u4E00\u4E2A Aether \u4E3B\u9898\uFF1A{want}",
    draft: "\u4E3A Hermes Desktop \u505A\u4E00\u4E2A Aether \u4E3B\u9898\uFF1A"
  },
  settings: {
    motion: {
      title: "\u52A8\u6001",
      desc: "\u5B8C\u6574\u6309\u4E0B\u65B9\u7684\u753B\u8D28\u64AD\u653E\u52A8\u753B\u3002\u67D4\u548C\u66F4\u6162\u66F4\u8F7B\u3002\u9759\u6B62\u53EA\u7ED8\u5236\u4E00\u5E27\u7136\u540E\u505C\u4E0B\u3002",
      full: "\u5B8C\u6574",
      calm: "\u67D4\u548C",
      still: "\u9759\u6B62"
    },
    living: {
      title: "\u52A8\u6001\u573A\u666F",
      desc: "\u5173\u95ED\u65F6\u573A\u666F\u4FDD\u6301\u539F\u6837\u3002\u73AF\u5883\u4F1A\u52A0\u5165\u5929\u6C14\u5E76\u8DDF\u968F\u4F60\u7684\u65F6\u949F\u3002\u54CD\u5E94\u8FD8\u4F1A\u56DE\u5E94 Hermes \u7684\u52A8\u4F5C\uFF1A\u53D1\u9001\u65F6\u4E00\u9635\u98CE\uFF0C\u601D\u8003\u65F6\u6D8C\u52A8\uFF0C\u56DE\u590D\u5230\u8FBE\u65F6\u4E00\u9053\u95EA\u5149\u3002",
      off: "\u5173",
      ambient: "\u73AF\u5883",
      reactive: "\u54CD\u5E94"
    },
    touches: {
      label: "\u5E94\u7528\u4E0A\u7684\u96EA\u548C\u971C",
      desc: "\u5728\u652F\u6301\u7684\u4E3B\u9898\u4E0A\uFF0C\u96EA\u4F1A\u5806\u5728\u8F93\u5165\u6846\u4E0A\uFF0C\u971C\u4F1A\u7ED3\u5728\u4FA7\u8FB9\u680F\u7684\u73BB\u7483\u4E0A\uFF0C\u51B0\u67F1\u6302\u5728\u6807\u9898\u680F\u4E0B\u65B9\u3002\u70B9\u4E00\u4E0B\u96EA\u53EF\u4EE5\u628A\u5B83\u6572\u6389\uFF0C\u5212\u8FC7\u5B83\u53EF\u4EE5\u64E6\u5E72\u51C0\u3002"
    },
    chatSnow: {
      label: "\u6240\u6709\u4E3B\u9898\u7684\u8F93\u5165\u6846\u4E0A\u90FD\u4E0B\u96EA",
      desc: "\u65E0\u8BBA\u4F7F\u7528\u54EA\u4E2A\u4E3B\u9898\uFF0C\u96EA\u90FD\u4F1A\u843D\u4E0B\u5E76\u5806\u5728\u8F93\u5165\u6846\u4E0A\u3002\u6BCF\u4E2A\u4E3B\u9898\u4ECD\u53EF\u5728\u81EA\u5B9A\u4E49\u91CC\u5173\u6389\u3002"
    },
    frostAll: {
      label: "\u6240\u6709\u4E3B\u9898\u7684\u4FA7\u8FB9\u680F\u4E0A\u90FD\u7ED3\u971C",
      desc: "\u65E0\u8BBA\u4F7F\u7528\u54EA\u4E2A\u4E3B\u9898\uFF0C\u4FA7\u8FB9\u680F\u7684\u73BB\u7483\u4E0A\u90FD\u4F1A\u7ED3\u971C\uFF0C\u7528\u6307\u9488\u5212\u8FC7\u5C31\u80FD\u64E6\u6389\u3002\u6BCF\u4E2A\u4E3B\u9898\u4ECD\u53EF\u5728\u81EA\u5B9A\u4E49\u91CC\u5173\u6389\u3002"
    },
    seasonal: {
      label: "\u5B63\u8282\u5929\u6C14",
      desc: "\u4ECE\u5341\u4E8C\u6708\u5230\u4E8C\u6708\uFF0C\u5408\u9002\u7684\u573A\u666F\u6709\u4E9B\u65E5\u5B50\u4F1A\u4E0B\u96EA\u3002"
    },
    strength: {
      title: "\u573A\u666F\u5F3A\u5EA6",
      desc: "\u5747\u8861\u4FDD\u8BC1\u6BCF\u4E2A\u4E3B\u9898\u7684\u6587\u5B57\u5BF9\u6BD4\u5EA6\u3002\u9C9C\u8273\u4F1A\u900F\u51FA\u66F4\u591A\u573A\u666F\uFF0C\u56E0\u6B64\u6700\u4EAE\u5904\uFF08\u6708\u4EAE\u3001\u592A\u9633\uFF09\u4E0A\u65B9\u7684\u6587\u5B57\u53EF\u80FD\u66F4\u96BE\u8BFB\u3002\u67D4\u548C\u9002\u5408\u957F\u65F6\u95F4\u9605\u8BFB\u3002",
      calm: "\u67D4\u548C",
      balanced: "\u5747\u8861",
      vivid: "\u9C9C\u8273"
    },
    glass: {
      label: "\u4FA7\u8FB9\u680F\u540E\u7684\u78E8\u7802\u73BB\u7483",
      desc: "\u628A\u4FA7\u8FB9\u680F\u540E\u7684\u573A\u666F\u78E8\u7802\u5904\u7406\uFF0C\u8BA9\u6D45\u8272\u4E3B\u9898\u4E0A\u7684\u6587\u5B57\u4E5F\u5BB9\u6613\u9605\u8BFB\u3002\u5B83\u8DDF\u968F\u573A\u666F\u5F3A\u5EA6\uFF1A\u67D4\u548C\u65F6\u66F4\u539A\uFF0C\u9C9C\u8273\u65F6\u66F4\u900F\u3002"
    },
    glassTint: {
      label: "\u73BB\u7483\u8272\u8C03",
      desc: "\u73BB\u7483\u5E26\u6709\u591A\u5C11\u4E3B\u9898\u989C\u8272\u3002\u8D8A\u5C11\uFF0C\u8D8A\u80FD\u900F\u51FA\u540E\u9762\u7684\u573A\u666F\u3002"
    },
    glassBlur: {
      label: "\u73BB\u7483\u6A21\u7CCA",
      desc: "\u73BB\u7483\u628A\u540E\u9762\u7684\u573A\u666F\u6A21\u7CCA\u5F97\u591A\u67D4\u548C\u3002"
    },
    glassShine: {
      label: "\u73BB\u7483\u5149\u6CFD",
      desc: "\u73BB\u7483\u4E0A\u7684\u5149\uFF1A\u5B83\u7684\u8FB9\u7F18\u3001\u5149\u6CFD\uFF0C\u4EE5\u53CA\u8DDF\u7740\u6307\u9488\u79FB\u52A8\u7684\u5149\u6655\u3002"
    },
    reduced: {
      label: "\u9075\u5FAA\u7CFB\u7EDF\u7684\u51CF\u5C11\u52A8\u6001\u6548\u679C",
      on: "\u4F60\u7684\u7CFB\u7EDF\u8981\u6C42\u51CF\u5C11\u52A8\u6001\u6548\u679C\uFF0C\u6240\u4EE5\u573A\u666F\u4FDD\u6301\u9759\u6B62\u3002",
      off: "\u5F53\u7CFB\u7EDF\u8981\u6C42\u51CF\u5C11\u52A8\u6001\u6548\u679C\u65F6\uFF0C\u8BA9\u573A\u666F\u4FDD\u6301\u9759\u6B62\u3002"
    },
    pause: {
      label: "Hermes \u5728\u540E\u53F0\u65F6\u6682\u505C",
      desc: "Hermes \u9690\u85CF\u6216\u6700\u5C0F\u5316\u65F6\uFF0C\u573A\u666F\u603B\u4F1A\u4F11\u7720\u3002\u5F00\u542F\u540E\uFF0C\u5176\u4ED6\u5E94\u7528\u5904\u4E8E\u524D\u53F0\u65F6\u4E5F\u4F1A\u6682\u505C\u3002"
    },
    pointer: {
      title: "\u6307\u9488\u53CD\u5E94",
      desc: "\u6307\u9488\u79FB\u52A8\u65F6\u573A\u666F\u5982\u4F55\u56DE\u5E94\uFF0C\u505C\u4E0B\u6765\u9605\u8BFB\u65F6\u53C8\u5982\u4F55\u5E73\u9759\u4E0B\u6765\u3002\u81EA\u52A8\u4F1A\u4E3A\u6BCF\u4E2A\u573A\u666F\u6311\u9009\u4E00\u79CD\uFF1A{modes}\u3002\u5173\u95ED\u65F6\u573A\u666F\u4FDD\u6301\u4E0D\u52A8\u3002",
      mode: "{name}\uFF08{note}\uFF09",
      auto: "\u81EA\u52A8",
      off: "\u5173",
      lens: "\u900F\u955C",
      ripples: "\u6D9F\u6F2A",
      well: "\u5F15\u529B\u4E95",
      repel: "\u6392\u65A5",
      wind: "\u98CE",
      lensNote: "\u573A\u666F\u50CF\u73BB\u7483\u4E00\u6837\u7ED5\u7740\u6307\u9488\u5F2F\u66F2",
      ripplesNote: "\u6307\u9488\u540E\u62D6\u7740\u5C3E\u8FF9\uFF0C\u70B9\u51FB\u4F1A\u8361\u5F00\u5706\u73AF",
      wellNote: "\u573A\u666F\u88AB\u5438\u5411\u6307\u9488\u5E76\u65CB\u8F6C",
      repelNote: "\u6307\u9488\u63A8\u5F00\u573A\u666F\uFF0C\u70B9\u51FB\u4F1A\u53D1\u51FA\u51B2\u51FB\u6CE2",
      windNote: "\u79FB\u52A8\u6307\u9488\u4F1A\u628A\u573A\u666F\u5439\u52A8"
    },
    quality: {
      title: "\u753B\u8D28",
      desc: "\u5E73\u6ED1\u573A\u666F\u7684\u5E27\u7387\u548C\u6E32\u67D3\u5206\u8FA8\u7387\u3002\u6296\u52A8\u548C\u50CF\u7D20\u573A\u666F\u5728\u4EFB\u4F55\u7EA7\u522B\u90FD\u5F88\u6E05\u6670\u3002",
      battery: "\u7701\u7535",
      balanced: "\u5747\u8861",
      high: "\u9AD8"
    },
    toast: {
      label: "\u63D0\u793A\u4E3B\u9898\u53D8\u5316",
      desc: "\u5F53 Hermes \u6216 /aether \u66F4\u6362\u4F60\u7684\u4E3B\u9898\u65F6\uFF0C\u663E\u793A\u5E26\u64A4\u9500\u6309\u94AE\u7684\u7B80\u77ED\u63D0\u793A\u3002"
    },
    gallery: {
      title: "\u4E3B\u9898\u5E93",
      desc: "\u9884\u8BBE\u3001Hermes \u4E3A\u4F60\u5236\u4F5C\u7684\u4E3B\u9898\u3001\u4F60\u5B89\u88C5\u7684\u5176\u4ED6\u521B\u4F5C\u8005\u7684\u4E3B\u9898\uFF0C\u4EE5\u53CA\u4E00\u4E2A\u7528\u6765\u63CF\u8FF0\u65B0\u4E3B\u9898\u7684\u8F93\u5165\u6846\u3002",
      open: "\u6253\u5F00\u4E3B\u9898\u5E93"
    },
    section: {
      look: "\u5916\u89C2",
      speed: "\u6027\u80FD",
      more: "\u66F4\u591A"
    }
  },
  schedule: {
    toggle: "\u6309\u65F6\u95F4\u6BB5\u5207\u6362\u4E3B\u9898",
    toggleDesc: "\u5728\u4F60\u7684\u65F6\u533A\u91CC\uFF0C\u4E3B\u9898\u4F1A\u5728\u4E00\u5929\u4E2D\u81EA\u52A8\u5207\u6362\u3002\u6B63\u5728\u8FDB\u884C\u7684\u56DE\u590D\u4F1A\u5148\u5B8C\u6210\uFF0C\u7136\u540E\u573A\u666F\u6E10\u53D8\u4E3A\u4E0B\u4E00\u4E2A\u3002\u4F60\u81EA\u5DF1\u9009\u62E9\u4E3B\u9898\u65F6\uFF0C\u65F6\u95F4\u8868\u4F1A\u6682\u505C\u5230\u4E0B\u4E00\u6B21\u5207\u6362\u3002",
    two: "\u767D\u5929\u548C\u591C\u665A",
    three: "\u65E9\u6668\u3001\u508D\u665A\u3001\u591C\u665A",
    parts: "\u65F6\u95F4\u6BB5",
    partsDesc: "\u4E00\u5929\u5206\u6210\u4E24\u6BB5\u6216\u4E09\u6BB5\u3002",
    keep: "\u4FDD\u7559\u5F53\u524D\u4E3B\u9898",
    computer: "\u8FD9\u53F0\u7535\u8111",
    computerZone: "\u8FD9\u53F0\u7535\u8111\uFF08{zone}\uFF09",
    paused: "\u56E0\u4E3A\u4F60\u9009\u62E9\u4E86 {name} \u800C\u6682\u505C\uFF0C\u5C06\u5728 {time} \u7EE7\u7EED\u3002",
    until: "{part}\uFF1A{name}\uFF0C\u76F4\u5230 {time}\u3002",
    keeps: "{part}\uFF1A\u4FDD\u6301\u5F53\u524D\u4E3B\u9898\uFF0C\u76F4\u5230 {time}\u3002",
    resumeNow: "\u7ACB\u5373\u7EE7\u7EED",
    startsAt: "{part}\u5F00\u59CB\u65F6\u95F4",
    hours: "\u5C0F\u65F6",
    minutes: "\u5206\u949F",
    themeOf: "{part}\u4E3B\u9898",
    slot: "{part}\uFF1A{name}",
    zone: "\u65F6\u533A",
    zoneDesc: "\u9664\u975E\u4F60\u9009\u62E9\u65F6\u533A\uFF0C\u5426\u5219\u8DDF\u968F\u8FD9\u53F0\u7535\u8111\u7684\u65F6\u949F\u3002"
  },
  gallery: {
    sub: "Hermes \u7684\u52A8\u6001\u4E3B\u9898\u3002\u6311\u4E00\u4E2A\uFF0C\u6216\u8005\u63CF\u8FF0\u4F60\u60F3\u8981\u7684\u6837\u5B50\uFF0CHermes \u4F1A\u5728\u4F60\u7684\u5BF9\u8BDD\u540E\u9762\u753B\u51FA\u914D\u8272\u548C\u52A8\u6001\u573A\u666F\u3002",
    canPaint: "Hermes \u53EF\u4EE5\u7ED8\u5236\u4E3B\u9898",
    presetsOnly: "\u6B64\u914D\u7F6E\u6587\u4EF6\u4EC5\u6709\u9884\u8BBE",
    connecting: "\u6B63\u5728\u8FDE\u63A5",
    settingsAria: "Aether \u8BBE\u7F6E",
    describe: "\u63CF\u8FF0\u4E00\u4E2A\u4E3B\u9898",
    placeholder: "\u63CF\u8FF0\u4E00\u4E2A\u4E3B\u9898\uFF0CHermes \u4F1A\u628A\u5B83\u753B\u51FA\u6765\u3002\u4E00\u79CD\u5FC3\u60C5\u3001\u4E00\u4E2A\u5730\u65B9\u3001\u4E00\u7EC4\u914D\u8272\u3001\u4E00\u79CD\u8D28\u611F...",
    make: "\u751F\u6210",
    noAgent: "\u6B64\u914D\u7F6E\u6587\u4EF6\u672A\u542F\u7528\u667A\u80FD\u4F53\u90E8\u5206\uFF0C\u6240\u4EE5 Hermes \u6682\u65F6\u4E0D\u80FD\u7ED8\u5236\u65B0\u4E3B\u9898\u3002\u9884\u8BBE\u7167\u5E38\u53EF\u7528\u3002",
    ideas: {
      sunset: "\u6D77\u4E0A\u7F13\u7F13\u843D\u4E0B\u7684\u6296\u52A8\u98CE\u683C\u5915\u9633",
      terminal: "\u6211\u7684\u7EC8\u7AEF\uFF0C\u4F46\u662F\u7425\u73C0\u8272\u8FD8\u4E0B\u7740\u96E8",
      space: "\u6DF1\u7A7A\u3001\u5B89\u9759\u7684\u661F\u661F\u3001\u84DD\u6652\u84DD",
      gold: "\u9ED1\u8272\u5927\u7406\u77F3\u4E0A\u7684\u91D1\u7B94",
      tokyo: "\u96E8\u591C\u7684\u4E1C\u4EAC\uFF0C\u9713\u8679\u5012\u5F71",
      forest: "\u9ECE\u660E\u65F6\u5B81\u9759\u7684\u68EE\u6797\uFF0C\u67D4\u548C\u7684\u7F51\u70B9"
    },
    yours: "\u4F60\u7684\u4E3B\u9898",
    yoursEmpty: "\u8FD8\u6CA1\u6709\u3002\u5728\u4E0A\u9762\u63CF\u8FF0\u4E00\u4E2A\u4E3B\u9898\uFF0C\u5728\u4EFB\u4F55\u5BF9\u8BDD\u91CC\u544A\u8BC9 Hermes \u4F60\u60F3\u8981\u4EC0\u4E48\uFF0C\u6216\u8005\u6539\u4E00\u4E0B\u9884\u8BBE\u7684\u989C\u8272\u3002",
    community: "\u6765\u81EA\u5176\u4ED6\u521B\u4F5C\u8005",
    communityNote: "\u6765\u81EA\u4F60\u5B89\u88C5\u7684\u5176\u4ED6\u63D2\u4EF6\u7684\u4E3B\u9898\u3002\u70B9\u51FB\u5373\u53EF\u5207\u6362\uFF0C\u6216\u8005\u91CD\u65B0\u4E3A\u5B83\u7684\u5F3A\u8C03\u8272\u4E0A\u8272\u3002\u5B83\u4EEC\u4ECD\u662F\u521B\u4F5C\u8005\u7684\u4F5C\u54C1\uFF1A\u573A\u666F\u548C\u6837\u5F0F\u5C5E\u4E8E\u4ED6\u4EEC\u3002",
    winter: "\u51AC\u5B63",
    presets: "\u9884\u8BBE",
    turnOff: "\u5173\u95ED\u80CC\u666F",
    motionSettings: "\u52A8\u6001\u548C\u6307\u9488\u8BBE\u7F6E",
    motionNote: "Hermes \u9690\u85CF\u65F6\u52A8\u6001\u4F1A\u6682\u505C\uFF0C\u5E76\u9075\u5FAA\u7CFB\u7EDF\u7684\u51CF\u5C11\u52A8\u6001\u6548\u679C\u8BBE\u7F6E\u3002",
    applyTitle: "\u5E94\u7528 {name}",
    customiseAria: "\u81EA\u5B9A\u4E49 {name}",
    customiseTitle: "\u81EA\u5B9A\u4E49\u989C\u8272\u548C\u6548\u679C",
    deleteAria: "\u5220\u9664 {name}",
    switchTo: "\u5207\u6362\u5230 {name}",
    yourAccent: "\u4F60\u7684\u5F3A\u8C03\u8272",
    by: "\u4F5C\u8005\uFF1A{name}",
    byRecoloured: "\u4F5C\u8005\uFF1A{name}\uFF0C\u5DF2\u6539\u8272",
    byRecolouredYou: "\u4F5C\u8005\uFF1A{name}\uFF0C\u7531\u4F60\u6539\u8272",
    recolourAria: "\u4E3A {name} \u6539\u8272",
    recolourTitle: "\u66F4\u6539\u5F3A\u8C03\u8272",
    pageAria: "\u6253\u5F00 {by} \u7684 {plugin} \u9875\u9762",
    pageTitle: "{by} \u7684\u9875\u9762",
    deleteRecolour: "\u5220\u9664\u8FD9\u4E2A\u6539\u8272"
  },
  editor: {
    title: "\u81EA\u5B9A\u4E49\uFF1A{name}",
    desc: "\u53EF\u4EE5\u66F4\u6539\u4EFB\u4F55\u989C\u8272\u6216\u6548\u679C\u3002Aether \u4F1A\u8BA9\u6587\u5B57\u5728\u52A8\u6001\u573A\u666F\u4E0A\u4FDD\u6301\u53EF\u8BFB\uFF0C\u5E76\u544A\u8BC9\u4F60\u5B83\u8C03\u6574\u4E86\u4EC0\u4E48\u3002",
    needsAgent: "\u4FDD\u5B58\u9700\u8981\u6B64\u914D\u7F6E\u6587\u4EF6\u542F\u7528 Aether \u7684\u667A\u80FD\u4F53\u90E8\u5206\uFF08Hermes Market \u6216\u80FD\u529B\uFF0C\u7136\u540E\u63D2\u4EF6\uFF0CAether\uFF09\u3002\u73B0\u5728\u5C31\u53EF\u4EE5\u8BD5\u7528\u989C\u8272\uFF1B\u5F00\u542F\u540E\u5373\u53EF\u4FDD\u5B58\u3002",
    checkFailed: "\u65E0\u6CD5\u68C0\u67E5\u8FD9\u4E9B\u989C\u8272\u3002",
    saveFailed: "\u65E0\u6CD5\u4FDD\u5B58\u4E3B\u9898\u3002",
    readable: "\u73B0\u5728\u5C31\u5F88\u597D\u8BFB\uFF1A\u65E0\u9700\u8C03\u6574\u3002",
    extras: "\u6B64\u4E3B\u9898\u4E2D",
    extraSnow: "\u96EA\u548C\u971C",
    extraChatSnow: "\u8F93\u5165\u6846\u4E0A\u7684\u96EA",
    extraFrost: "\u4FA7\u8FB9\u680F\u4E0A\u7684\u971C",
    extraWeather: "\u5929\u6C14",
    extraReactions: "\u4E92\u52A8\u53CD\u5E94",
    extraReactionsNote: "\u5728\u53D1\u9001\u3001\u5DE5\u5177\u8C03\u7528\u548C\u56DE\u590D\u65F6\u505A\u51FA\u53CD\u5E94",
    extrasNote: "\u7ACB\u5373\u751F\u6548",
    checking: "\u6B63\u5728\u68C0\u67E5\u53EF\u8BFB\u6027...",
    name: "\u540D\u79F0",
    rollTitle: "\u4ECE\u540C\u4E00\u7EC4\u914D\u8272\u548C\u8C10\u4E2D\u4E3A {name} \u751F\u6210\u65B0\u989C\u8272\uFF0C\u4FDD\u7559\u5B83\u7684\u660E\u6697",
    roll: "\u968F\u673A\u989C\u8272",
    harmonyNote: "\u4EE5{hue}\u4E3A\u4E2D\u5FC3\u7684{harmony}\u914D\u8272\u3002",
    theme: "\u4E3B\u9898",
    background: "\u80CC\u666F",
    accent: "\u5F3A\u8C03\u8272",
    text: "\u6587\u5B57",
    textAuto: "\u6587\u5B57\uFF08\u81EA\u52A8\uFF09",
    scene: "\u573A\u666F\uFF0C\u4ECE\u67D4\u548C\u5230\u660E\u4EAE",
    sceneColour: "\u573A\u666F\u989C\u8272 {n}",
    addScene: "\u6DFB\u52A0\u573A\u666F\u989C\u8272",
    pick: "{label}\uFF1A\u9009\u62E9\u989C\u8272",
    hue: "{label}\uFF1A\u8272\u76F8",
    hex: "{label}\uFF1A\u5341\u516D\u8FDB\u5236\u503C",
    remove: "\u79FB\u9664{label}",
    reset: "\u91CD\u7F6E",
    saving: "\u6B63\u5728\u4FDD\u5B58...",
    update: "\u66F4\u65B0\u5E76\u5E94\u7528",
    save: "\u4FDD\u5B58\u5E76\u5E94\u7528",
    custom: "{name}\uFF08\u81EA\u5B9A\u4E49\uFF09",
    withFinish: "{name}\uFF0C{finish}",
    finish: "\u6548\u679C",
    size: "\u5927\u5C0F",
    finishSize: "\u6548\u679C\u5927\u5C0F",
    pattern: "\u56FE\u6848",
    ditherPattern: "\u6296\u52A8\u56FE\u6848",
    finishes: {
      none: "\u5E73\u6ED1",
      dither: "\u6296\u52A8",
      halftone: "\u7F51\u70B9",
      ascii: "ASCII",
      braille: "\u76F2\u6587",
      grain: "\u9897\u7C92",
      scanlines: "\u626B\u63CF\u7EBF",
      crt: "CRT",
      glitch: "\u6545\u969C",
      pixel: "\u50CF\u7D20"
    },
    finishWords: {
      none: "\u5E73\u6ED1",
      dither: "\u6296\u52A8",
      halftone: "\u7F51\u70B9",
      ascii: "ASCII",
      braille: "\u76F2\u6587",
      grain: "\u9897\u7C92",
      scanlines: "\u626B\u63CF\u7EBF",
      crt: "CRT",
      glitch: "\u6545\u969C",
      pixel: "\u50CF\u7D20"
    },
    finishNotes: {
      none: "\u5E73\u6ED1\u7684\u989C\u8272\u3002",
      dither: "\u7528\u573A\u666F\u989C\u8272\u505A\u6709\u5E8F\uFF08Bayer\uFF09\u6296\u52A8\uFF0C\u50CF\u7D20\u6E05\u6670\u3002",
      halftone: "\u6309\u4EAE\u5EA6\u51B3\u5B9A\u5927\u5C0F\u7684\u5370\u5237\u7F51\u70B9\u3002",
      ascii: "\u7528\u6587\u5B57\u5B57\u7B26\u753B\u51FA\u7684\u573A\u666F\u3002",
      grain: "\u5E26\u80F6\u7247\u9897\u7C92\u7684\u5E73\u6ED1\u989C\u8272\u3002",
      braille: "\u7528\u76F2\u6587\u70B9\u753B\u51FA\u7684\u573A\u666F\uFF0C\u5E26\u6296\u52A8\u3002",
      scanlines: "\u5E26\u626B\u63CF\u7EBF\u7684\u5E73\u6ED1\u989C\u8272\u3002",
      crt: "\u8001\u5F0F\u663E\u793A\u5668\uFF1A\u626B\u63CF\u7EBF\u3001\u8367\u5149\u7C89\u906E\u7F69\u3001\u8272\u8FB9\u3001\u66F2\u9762\u73BB\u7483\u3002",
      glitch: "\u5E72\u51C0\u7684\u753B\u9762\uFF0C\u6BCF\u9694\u51E0\u79D2\u51FA\u73B0\u77ED\u6682\u7684\u4FE1\u53F7\u4E2D\u65AD\u3002",
      pixel: "\u4E0D\u5E26\u6296\u52A8\u7684\u7C97\u5927\u9A6C\u8D5B\u514B\u50CF\u7D20\u3002"
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "\u84DD\u566A\u58F0"
    },
    harmonies: {
      analogous: "\u7C7B\u4F3C\u8272",
      complementary: "\u4E92\u8865\u8272",
      split: "\u5206\u88C2\u4E92\u8865\u8272",
      triadic: "\u4E09\u89D2\u8272",
      monochrome: "\u5355\u8272"
    },
    hues: {
      pink: "\u7C89\u8272",
      red: "\u7EA2\u8272",
      orange: "\u6A59\u8272",
      gold: "\u91D1\u8272",
      yellow: "\u9EC4\u8272",
      green: "\u7EFF\u8272",
      teal: "\u9752\u7EFF\u8272",
      cyan: "\u9752\u8272",
      blue: "\u84DD\u8272",
      violet: "\u7D2B\u8272",
      magenta: "\u54C1\u7EA2"
    }
  },
  recolour: {
    title: "\u6539\u8272\uFF1A{name}",
    experimental: "\u5B9E\u9A8C\u6027",
    experimentalTitle: "\u4E3A\u5176\u4ED6\u521B\u4F5C\u8005\u7684\u4E3B\u9898\u6539\u8272\u662F\u5B9E\u9A8C\u6027\u529F\u80FD",
    desc: "\u4E3A\u6309\u94AE\u3001\u94FE\u63A5\u548C\u9AD8\u4EAE\u9009\u62E9\u65B0\u7684\u5F3A\u8C03\u8272\u3002\u5176\u4F59\u90E8\u5206\u4FDD\u6301\u521B\u4F5C\u8005\u7684\u539F\u6837\uFF0C\u6539\u8272\u53EA\u4FDD\u5B58\u5728\u8FD9\u53F0\u7535\u8111\u4E0A\u3002\u4E3A\u5176\u4ED6\u521B\u4F5C\u8005\u7684\u4E3B\u9898\u6539\u8272\u662F\u5B9E\u9A8C\u6027\u529F\u80FD\uFF1A\u5982\u679C\u770B\u8D77\u6765\u4E0D\u5BF9\u52B2\uFF0C\u5220\u9664\u6539\u8272\u5373\u53EF\u56DE\u5230\u539F\u7248\u3002",
    accents: "\u5F3A\u8C03\u8272",
    any: "\u4EFB\u610F\u989C\u8272",
    chooseAny: "\u9009\u62E9\u4EFB\u610F\u5F3A\u8C03\u8272",
    button: "\u6309\u94AE",
    link: "\u9AD8\u4EAE\u94FE\u63A5",
    own: "\u8FD9\u662F {name} \u81EA\u5E26\u7684\u5F3A\u8C03\u8272\u3002",
    showing: "\u540E\u9762\u7684\u7A97\u53E3\u663E\u793A\u7684\u662F\u4EE5{colour}\u4E3A\u5F3A\u8C03\u8272\u7684 {name}\u3002",
    pickToSee: "\u9009\u4E00\u4E2A\u989C\u8272\uFF0C\u770B\u770B {name} \u7528\u5B83\u7684\u6837\u5B50\u3002",
    save: "\u4FDD\u5B58\u5E76\u5207\u6362",
    swatches: {
      mono: "\u9ED1\u767D",
      green: "GitHub \u7EFF",
      cyan: "\u8D5B\u535A\u9752",
      blue: "Nous \u84DD",
      violet: "\u7D2B\u5916",
      pink: "\u82AD\u6BD4\u7C89",
      red: "\u7535\u5149\u7EA2",
      orange: "\u5B89\u5168\u6A59"
    }
  },
  agent: {
    applied: "\u5DF2\u5728\u663E\u793A\u6B64\u5BF9\u8BDD\u7684 Hermes Desktop \u7A97\u53E3\u4E2D\u5E94\u7528\u3002",
    pending: "\u5DF2\u4FDD\u5B58\u3002\u76EE\u524D\u6CA1\u6709 Hermes Desktop \u7A97\u53E3\u5728\u663E\u793A\u6B64\u5BF9\u8BDD\uFF0CHermes Desktop \u4E0B\u6B21\u8FDE\u63A5\u5230\u6B64\u914D\u7F6E\u6587\u4EF6\u65F6\u4F1A\u5E94\u7528\u5B83\u3002",
    list: "Aether \u4E3B\u9898\uFF08\u7528 /aether <name> \u5E94\u7528\uFF0C\u6216\u7528 /aether off \u5173\u95ED\uFF09\uFF1A",
    offChoice: "\u56DE\u5230\u4E0A\u4E00\u4E2A\u4E3B\u9898",
    pick: "\u9009\u62E9\u4E00\u4E2A\u52A8\u6001\u4E3B\u9898",
    usage: "\u7528\u6CD5\uFF1A/aether <name> | /aether off | /aether list | /aether schedule\u3002\u4E5F\u53EF\u4EE5\u76F4\u63A5\u544A\u8BC9 Hermes \u4F60\u60F3\u8981\u7684\u6837\u5B50\u3002",
    scheduleUsage: "\u7528\u6CD5\uFF1A/aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "\u5728 Hermes Desktop \u4E2D\u6253\u5F00\u6B64\u5BF9\u8BDD\u4EE5\u66F4\u6539\u4E3B\u9898\u65F6\u95F4\u8868\u3002",
    scheduleOpen: "\u5DF2\u5728 Aether \u8BBE\u7F6E\u4E2D\u6253\u5F00\u4E3B\u9898\u65F6\u95F4\u8868\u3002",
    scheduleOn: "\u4E3B\u9898\u65F6\u95F4\u8868\u5DF2\u5F00\u542F\u3002",
    scheduleOff: "\u4E3B\u9898\u65F6\u95F4\u8868\u5DF2\u5173\u95ED\u3002",
    scheduleResume: "\u4E3B\u9898\u65F6\u95F4\u8868\u5DF2\u7EE7\u7EED\u3002",
    offLive: "Aether \u80CC\u666F\u5DF2\u5173\u95ED\u3002",
    offPending: "Hermes Desktop \u8FDE\u63A5\u540E\u4F1A\u5173\u95ED\u80CC\u666F\u3002",
    unknown: "\u6CA1\u6709\u540D\u4E3A {name} \u7684 Aether \u4E3B\u9898\u3002\u8BD5\u8BD5 /aether list\u3002",
    themeSet: "Aether\uFF1A{name}\u3002",
    notes: {
      text: "\u6587\u5B57",
      mutedText: "\u6B21\u8981\u6587\u5B57",
      accentName: "\u5F3A\u8C03\u8272",
      lightened: "{name}\u5DF2\u4ECE {old} \u8C03\u4EAE\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u53EF\u8BFB\uFF08{ratio}:1\uFF09\u3002",
      darkened: "{name}\u5DF2\u4ECE {old} \u8C03\u6697\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u53EF\u8BFB\uFF08{ratio}:1\uFF09\u3002",
      accentLightened: "{name}\u5DF2\u4ECE {old} \u8C03\u4EAE\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u9192\u76EE\uFF08{ratio}:1\uFF09\u3002",
      accentDarkened: "{name}\u5DF2\u4ECE {old} \u8C03\u6697\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u9192\u76EE\uFF08{ratio}:1\uFF09\u3002",
      backgroundDarker: "\u80CC\u666F\u5DF2\u4ECE {old} \u8C03\u6697\u5230 {new}\uFF1A\u5728\u4E2D\u95F4\u8272\u8C03\u4E0A\u6587\u5B57\u65E0\u6CD5\u4FDD\u6301\u53EF\u8BFB\u3002\u8272\u76F8\u4FDD\u6301\u4E0D\u53D8\u3002",
      backgroundLighter: "\u80CC\u666F\u5DF2\u4ECE {old} \u8C03\u4EAE\u5230 {new}\uFF1A\u5728\u4E2D\u95F4\u8272\u8C03\u4E0A\u6587\u5B57\u65E0\u6CD5\u4FDD\u6301\u53EF\u8BFB\u3002\u8272\u76F8\u4FDD\u6301\u4E0D\u53D8\u3002",
      glass: "\u573A\u666F\u4E0A\u7684\u73BB\u7483\u7A0D\u5FAE\u52A0\u539A\u4E86\uFF08{old} \u5230 {new}\uFF09\uFF0C\u8BA9\u6587\u5B57\u5728\u6700\u4EAE\u5904\u4E5F\u4FDD\u6301\u53EF\u8BFB\uFF08{ratio}:1\uFF09\u3002",
      softened: "\u573A\u666F\u592A\u4EAE\uFF0C\u6587\u5B57\u65E0\u6CD5\u4FDD\u6301\u53EF\u8BFB\uFF0C\u6240\u4EE5\u73BB\u7483\u5DF2\u8C03\u5230\u6700\u539A\uFF0C\u573A\u666F\u989C\u8272\u5411\u80CC\u666F\u67D4\u5316\u4E86 {percent}%\u3002",
      presetName: "\u5DF2\u53E6\u5B58\u4E3A {name}\uFF1A{preset} \u662F\u9884\u8BBE\uFF0C\u9884\u8BBE\u4F1A\u4FDD\u7559\u81EA\u5DF1\u7684\u540D\u79F0\u3002",
      textPicked: "\u5DF2\u4E3A\u65B0\u80CC\u666F\u9009\u597D\u6587\u5B57\u989C\u8272\u3002",
      calmest: "\u573A\u666F\u4E2D\u6700\u67D4\u548C\u7684\u989C\u8272\u73B0\u5728\u4E0E\u65B0\u80CC\u666F\u4E00\u81F4\u3002"
    }
  },
  presets: {
    "aether-olympus": "\u4E91\u7AEF\u4E4B\u4E0A\u7684\u795E\u6BBF\uFF0C\u5C4B\u9876\u88AB\u96D5\u523B\u592A\u9633\u7684\u5149\u8292\u6258\u8D77\uFF0CNous \u84DD\u914D\u91D1\u8272",
    "aether-cyanotype": "Nous \u84DD\u58A8\u6C34\u70B9\u67D3\u5728\u7EB8\u4E0A\uFF0C\u50CF\u4E00\u5F20\u4ECD\u5728\u663E\u5F71\u7684\u76F8\u7247\u822C\u6F02\u6D6E",
    "aether-aether": "\u6781\u5149\u5728\u96EA\u5CF0\u4E0A\u5212\u51FA\u5F27\u7EBF\uFF0C\u5012\u6620\u5728\u5B81\u9759\u7684\u9AD8\u5C71\u6E56\u4E2D",
    "aether-alpenglow": "\u7FA4\u5C71\u6E10\u9690\u4E8E\u7D2B\u8272\u66AE\u8272\uFF0C\u5C71\u8C37\u96FE\u6C14\u5728\u5176\u95F4\u98D8\u8361",
    "aether-event-horizon": "\u62AB\u7740\u81EA\u8EAB\u5149\u8292\u7684\u9ED1\u6D1E\uFF1A\u5438\u79EF\u76D8\u5F2F\u6210\u4E00\u5708\u71C3\u70E7\u7684\u5149\u73AF",
    "aether-earthrise": "\u9ECE\u660E\u4ECE\u4E16\u754C\u7684\u8FB9\u7F18\u7834\u6653\uFF0C\u591C\u534A\u7403\u4E0A\u57CE\u5E02\u706F\u706B\u70B9\u70B9",
    "aether-selene": "\u6EE1\u6708\u5728\u5B81\u9759\u7684\u591C\u6D77\u4E0A\u94FA\u51FA\u4E00\u6761\u5149\u8DEF",
    "aether-mirage": "\u9EC4\u91D1\u65F6\u523B\u7684\u6C99\u4E18\uFF0C\u98CE\u628A\u6C99\u4ECE\u6C99\u810A\u4E0A\u5439\u6563",
    "aether-above-the-clouds": "\u6668\u5149\u4E2D\u7684\u4E91\u6D77\uFF0C\u4ECE\u9760\u7A97\u5EA7\u4F4D\u671B\u51FA\u53BB",
    "aether-after-hours": "\u96E8\u4E2D\u7684\u9713\u8679\u4E4B\u57CE\uFF0C\u7A97\u5149\u5012\u6620\u5728\u6E7F\u6F09\u6F09\u7684\u8857\u4E0A",
    "aether-hanami": "\u5934\u9876\u7684\u6A31\u82B1\u679D\u548C\u5728\u6625\u5149\u4E2D\u98D8\u843D\u7684\u82B1\u74E3",
    "aether-helios": "\u65E0\u5C3D\u7F51\u683C\u4E0A\u7684\u6761\u7EB9\u592A\u9633\uFF0C\u50CF\u8001\u5F0F\u8857\u673A\u4E00\u6837\u505A\u4E86\u6296\u52A8",
    "aether-talaria": "\u94F6\u8272\u53CC\u7FFC\u5168\u901F\u63A0\u8FC7\u4E91\u6D77\uFF0C\u7FBD\u6BDB\u88AB\u98CE\u6495\u843D",
    "aether-styx": "\u5E7D\u6697\u6CB3\u6D41\u7684\u7B49\u9AD8\u7EBF\u7F13\u7F13\u6F02\u79FB\uFF0CHermes \u6307\u5F15\u6E21\u6CB3\u7684\u8DEF",
    "aether-phosphor": "\u7ECF\u5178\u7684 Hermes \u7425\u73C0\u8272\u7EC8\u7AEF\uFF0C\u5B57\u7B26\u5982\u96E8\u843D\u4E0B",
    "aether-caduceus-gold": "\u706B\u82B1\u5728 Hermes \u65D7\u5E1C\u7684\u91D1\u94DC\u8272\u4E2D\u5347\u8D77\uFF0C\u50CF\u7D20\u6296\u52A8",
    "aether-folio": "\u7EB8\u4E0A\u4EE5\u4E00\u4F4D\u8272\u58A8\u6C34\u753B\u51FA\u7684\u7FA4\u5C71\uFF0C\u50CF\u4E00\u9875\u65E7\u91CE\u5916\u7B14\u8BB0",
    "aether-pocket": "\u56DB\u79CD\u638C\u673A\u7EFF\u8272\u7684\u6708\u591C\u6D77\u9762\uFF0C\u7C97\u72B7\u53C8\u6000\u65E7",
    "aether-solstice": "\u5965\u6797\u5339\u65AF\u6700\u6F2B\u957F\u7684\u591C\uFF0CHermes \u6D77\u519B\u84DD\uFF1A\u795E\u6BBF\u4E0A\u79EF\u96EA\uFF0C\u592A\u9633\u7684\u7B2C\u4E00\u62B9\u91D1\u8272\u6B63\u5728\u56DE\u6765",
    "aether-hestia": "\u7076\u795E\u4E4B\u706B\u71C3\u5728\u77F3\u780C\u7089\u7076\u91CC\uFF0C\u7816\u4E0A\u6696\u5149\uFF0C\u7A97\u4E0A\u7ED3\u971C",
    "aether-boreas": "\u5317\u98CE\u5439\u8FC7\u7FA4\u5C71\uFF1A\u7EB8\u4E0A\u58A8\u8272\u4E0E\u6DE1\u84DD\u7684\u66B4\u98CE\u96EA",
    "aether-hyperborea": "\u5317\u98CE\u4E4B\u5916\u7684\u571F\u5730\uFF1A\u4E09\u91CD\u6781\u5149\u5E18\u5E55\u5782\u5728\u96EA\u539F\u548C\u677E\u6811\u5C71\u810A\u4E4B\u4E0A",
    "aether-saturnalia": "\u5E73\u5B89\u591C\uFF1A\u7F00\u7740\u661F\u661F\u3001\u5806\u6EE1\u793C\u7269\u7684\u5723\u8BDE\u6811\uFF0C\u8986\u96EA\u7684\u5C4B\u9876\uFF0C\u53D1\u9001\u65F6\u96EA\u6A47\u4ECE\u6708\u4EAE\u524D\u98DE\u8FC7",
    "aether-kairos": "\u795E\u6BBF\u4E4B\u57CE\u7684\u5348\u591C\uFF0C\u4E3A\u6070\u597D\u7684\u65F6\u523B\u71C3\u653E\u7684\u70DF\u82B1\uFF0C\u732E\u7ED9\u65B0\u5E74\u591C",
    "aether-pocket-winter": "\u56DB\u79CD\u638C\u673A\u7EFF\u8272\u7684\u96EA\u666F\uFF0C\u677E\u6811\u548C\u4F4E\u5782\u7684\u6708\u4EAE",
    "aether-evergreen-folio": "\u6696\u8272\u7EB8\u4E0A\u67D4\u548C\u7EFF\u58A8\u753B\u51FA\u7684\u677E\u6797\uFF0C\u6797\u8FB9\u4E00\u5EA7\u5C0F\u5C4B\uFF0C\u50CF\u4E00\u672C\u51AC\u65E5\u91CE\u5916\u7B14\u8BB0"
  }
};

// locales/zh-hant.json
var zh_hant_default = {
  common: {
    on: "\u958B",
    off: "\u95DC",
    undo: "\u5FA9\u539F",
    apply: "\u5957\u7528",
    gallery: "\u4E3B\u984C\u5EAB",
    cancel: "\u53D6\u6D88",
    resume: "\u7E7C\u7E8C",
    settings: "\u8A2D\u5B9A",
    customise: "\u81EA\u8A02",
    onNow: "\u4F7F\u7528\u4E2D",
    delete: "\u522A\u9664"
  },
  parts: {
    morning: "\u65E9\u6668",
    evening: "\u508D\u665A",
    night: "\u591C\u665A"
  },
  chip: {
    aria: "Aether \u4E3B\u984C\uFF1A{name}",
    allSettings: "\u6240\u6709 Aether \u8A2D\u5B9A",
    paused: "\u6392\u7A0B\u5DF2\u66AB\u505C\uFF0C\u76F4\u5230 {time}",
    next: "{time} \u5207\u63DB\u5230{part}\u4E3B\u984C"
  },
  notice: {
    isOn: "\u5DF2\u555F\u7528 {name}",
    motion: "\u52D5\u614B\uFF1A{mode}",
    inComposer: "\u4F60\u7684\u8981\u6C42\u5DF2\u653E\u9032\u8F38\u5165\u6846\uFF1A\u6309 Enter \u50B3\u9001\u7D66 Hermes\u3002"
  },
  appearance: {
    title: "\u52D5\u614B\u4E3B\u984C",
    isOn: "\u6B63\u5728\u4F7F\u7528 {name}\u3002",
    desc: "\u4F86\u81EA Aether \u7684\u52D5\u756B\u5834\u666F\uFF0C\u4E5F\u53EF\u4EE5\u8ACB Hermes \u70BA\u4F60\u7E6A\u88FD\u5C08\u5C6C\u4E3B\u984C\u3002",
    open: "\u958B\u555F\u4E3B\u984C\u5EAB",
    motion: "\u52D5\u614B"
  },
  palette: {
    gallery: "Aether\uFF1A\u958B\u555F\u4E3B\u984C\u5EAB",
    off: "Aether\uFF1A\u95DC\u9589\u80CC\u666F",
    motion: "Aether\uFF1A\u5207\u63DB\u52D5\u614B\uFF08\u5B8C\u6574\u3001\u67D4\u548C\u3001\u975C\u6B62\uFF09",
    schedule: "Aether\uFF1A\u4E3B\u984C\u6392\u7A0B...",
    resume: "Aether\uFF1A\u7E7C\u7E8C\u4E3B\u984C\u6392\u7A0B",
    describe: "Aether\uFF1A\u63CF\u8FF0\u4E00\u500B\u65B0\u4E3B\u984C..."
  },
  prompt: {
    make: "\u70BA Hermes Desktop \u505A\u4E00\u500B Aether \u4E3B\u984C\uFF1A{want}",
    draft: "\u70BA Hermes Desktop \u505A\u4E00\u500B Aether \u4E3B\u984C\uFF1A"
  },
  settings: {
    motion: {
      title: "\u52D5\u614B",
      desc: "\u5B8C\u6574\u6703\u4EE5\u4E0B\u65B9\u7684\u756B\u8CEA\u64AD\u653E\u52D5\u756B\u3002\u67D4\u548C\u66F4\u6162\u66F4\u8F15\u3002\u975C\u6B62\u53EA\u7E6A\u88FD\u4E00\u683C\u756B\u9762\u5C31\u505C\u4E0B\u3002",
      full: "\u5B8C\u6574",
      calm: "\u67D4\u548C",
      still: "\u975C\u6B62"
    },
    living: {
      title: "\u52D5\u614B\u5834\u666F",
      desc: "\u95DC\u9589\u6642\u5834\u666F\u7DAD\u6301\u539F\u6A23\u3002\u74B0\u5883\u6703\u52A0\u5165\u5929\u6C23\u4E26\u8DDF\u96A8\u4F60\u7684\u6642\u9418\u3002\u56DE\u61C9\u9084\u6703\u5C0D Hermes \u7684\u52D5\u4F5C\u505A\u51FA\u53CD\u61C9\uFF1A\u50B3\u9001\u6642\u5439\u8D77\u4E00\u9663\u98A8\uFF0C\u601D\u8003\u6642\u6E67\u52D5\uFF0C\u56DE\u8986\u62B5\u9054\u6642\u4E00\u9053\u9583\u5149\u3002",
      off: "\u95DC",
      ambient: "\u74B0\u5883",
      reactive: "\u56DE\u61C9"
    },
    touches: {
      label: "\u61C9\u7528\u7A0B\u5F0F\u4E0A\u7684\u96EA\u548C\u971C",
      desc: "\u5728\u652F\u63F4\u7684\u4E3B\u984C\u4E0A\uFF0C\u96EA\u6703\u5806\u5728\u8F38\u5165\u6846\u4E0A\uFF0C\u971C\u6703\u7D50\u5728\u5074\u908A\u6B04\u7684\u73BB\u7483\u4E0A\uFF0C\u51B0\u67F1\u639B\u5728\u6A19\u984C\u5217\u4E0B\u65B9\u3002\u9EDE\u4E00\u4E0B\u96EA\u53EF\u4EE5\u628A\u5B83\u6572\u6389\uFF0C\u5283\u904E\u5B83\u53EF\u4EE5\u64E6\u4E7E\u6DE8\u3002"
    },
    chatSnow: {
      label: "\u6240\u6709\u4E3B\u984C\u7684\u8F38\u5165\u6846\u4E0A\u90FD\u4E0B\u96EA",
      desc: "\u7121\u8AD6\u4F7F\u7528\u54EA\u500B\u4E3B\u984C\uFF0C\u96EA\u90FD\u6703\u843D\u4E0B\u4E26\u5806\u5728\u8F38\u5165\u6846\u4E0A\u3002\u6BCF\u500B\u4E3B\u984C\u4ECD\u53EF\u5728\u81EA\u8A02\u88E1\u95DC\u6389\u3002"
    },
    frostAll: {
      label: "\u6240\u6709\u4E3B\u984C\u7684\u5074\u908A\u6B04\u4E0A\u90FD\u7D50\u971C",
      desc: "\u7121\u8AD6\u4F7F\u7528\u54EA\u500B\u4E3B\u984C\uFF0C\u5074\u908A\u6B04\u7684\u73BB\u7483\u4E0A\u90FD\u6703\u7D50\u971C\uFF0C\u7528\u6307\u6A19\u5283\u904E\u5C31\u80FD\u64E6\u6389\u3002\u6BCF\u500B\u4E3B\u984C\u4ECD\u53EF\u5728\u81EA\u8A02\u88E1\u95DC\u6389\u3002"
    },
    seasonal: {
      label: "\u5B63\u7BC0\u5929\u6C23",
      desc: "\u5F9E\u5341\u4E8C\u6708\u5230\u4E8C\u6708\uFF0C\u5408\u9069\u7684\u5834\u666F\u6709\u4E9B\u65E5\u5B50\u6703\u4E0B\u96EA\u3002"
    },
    strength: {
      title: "\u5834\u666F\u5F37\u5EA6",
      desc: "\u5747\u8861\u6703\u78BA\u4FDD\u6BCF\u500B\u4E3B\u984C\u7684\u6587\u5B57\u5C0D\u6BD4\u3002\u9BAE\u8C54\u6703\u900F\u51FA\u66F4\u591A\u5834\u666F\uFF0C\u56E0\u6B64\u6700\u4EAE\u8655\uFF08\u6708\u4EAE\u3001\u592A\u967D\uFF09\u4E0A\u65B9\u7684\u6587\u5B57\u53EF\u80FD\u8F03\u96E3\u95B1\u8B80\u3002\u67D4\u548C\u9069\u5408\u9577\u6642\u9593\u95B1\u8B80\u3002",
      calm: "\u67D4\u548C",
      balanced: "\u5747\u8861",
      vivid: "\u9BAE\u8C54"
    },
    glass: {
      label: "\u5074\u908A\u6B04\u5F8C\u65B9\u7684\u6BDB\u73BB\u7483",
      desc: "\u628A\u5074\u908A\u6B04\u5F8C\u65B9\u7684\u5834\u666F\u9727\u5316\uFF0C\u8B93\u6DFA\u8272\u4E3B\u984C\u4E0A\u7684\u6587\u5B57\u4E5F\u5BB9\u6613\u95B1\u8B80\u3002\u5B83\u8DDF\u96A8\u5834\u666F\u5F37\u5EA6\uFF1A\u67D4\u548C\u6642\u8F03\u539A\uFF0C\u9BAE\u8C54\u6642\u8F03\u900F\u3002"
    },
    glassTint: {
      label: "\u73BB\u7483\u8272\u8ABF",
      desc: "\u73BB\u7483\u5E36\u6709\u591A\u5C11\u4E3B\u984C\u984F\u8272\u3002\u8D8A\u5C11\uFF0C\u8D8A\u80FD\u900F\u51FA\u5F8C\u9762\u7684\u5834\u666F\u3002"
    },
    glassBlur: {
      label: "\u73BB\u7483\u6A21\u7CCA",
      desc: "\u73BB\u7483\u628A\u5F8C\u9762\u7684\u5834\u666F\u6A21\u7CCA\u5F97\u591A\u67D4\u548C\u3002"
    },
    glassShine: {
      label: "\u73BB\u7483\u5149\u6FA4",
      desc: "\u73BB\u7483\u4E0A\u7684\u5149\uFF1A\u5B83\u7684\u908A\u7DE3\u3001\u5149\u6FA4\uFF0C\u4EE5\u53CA\u8DDF\u8457\u6307\u6A19\u79FB\u52D5\u7684\u5149\u6688\u3002"
    },
    reduced: {
      label: "\u9075\u5FAA\u7CFB\u7D71\u7684\u6E1B\u5C11\u52D5\u614B\u6548\u679C",
      on: "\u4F60\u7684\u7CFB\u7D71\u8981\u6C42\u6E1B\u5C11\u52D5\u614B\u6548\u679C\uFF0C\u6240\u4EE5\u5834\u666F\u4FDD\u6301\u975C\u6B62\u3002",
      off: "\u7576\u7CFB\u7D71\u8981\u6C42\u6E1B\u5C11\u52D5\u614B\u6548\u679C\u6642\uFF0C\u8B93\u5834\u666F\u4FDD\u6301\u975C\u6B62\u3002"
    },
    pause: {
      label: "Hermes \u5728\u80CC\u666F\u6642\u66AB\u505C",
      desc: "Hermes \u96B1\u85CF\u6216\u6700\u5C0F\u5316\u6642\uFF0C\u5834\u666F\u4E00\u5F8B\u6703\u4F11\u7720\u3002\u958B\u555F\u5F8C\uFF0C\u5176\u4ED6\u61C9\u7528\u7A0B\u5F0F\u5728\u524D\u666F\u6642\u4E5F\u6703\u66AB\u505C\u3002"
    },
    pointer: {
      title: "\u6307\u6A19\u53CD\u61C9",
      desc: "\u6307\u6A19\u79FB\u52D5\u6642\u5834\u666F\u5982\u4F55\u56DE\u61C9\uFF0C\u505C\u4E0B\u4F86\u95B1\u8B80\u6642\u53C8\u5982\u4F55\u5E73\u975C\u4E0B\u4F86\u3002\u81EA\u52D5\u6703\u70BA\u6BCF\u500B\u5834\u666F\u6311\u9078\u4E00\u7A2E\uFF1A{modes}\u3002\u95DC\u9589\u6642\u5834\u666F\u4FDD\u6301\u4E0D\u52D5\u3002",
      mode: "{name}\uFF08{note}\uFF09",
      auto: "\u81EA\u52D5",
      off: "\u95DC",
      lens: "\u900F\u93E1",
      ripples: "\u6F23\u6F2A",
      well: "\u91CD\u529B\u4E95",
      repel: "\u6392\u65A5",
      wind: "\u98A8",
      lensNote: "\u5834\u666F\u50CF\u73BB\u7483\u4E00\u6A23\u7E5E\u8457\u6307\u6A19\u5F4E\u66F2",
      ripplesNote: "\u6307\u6A19\u5F8C\u62D6\u8457\u5C3E\u8DE1\uFF0C\u9EDE\u64CA\u6703\u76EA\u958B\u5713\u74B0",
      wellNote: "\u5834\u666F\u88AB\u5438\u5411\u6307\u6A19\u4E26\u65CB\u8F49",
      repelNote: "\u6307\u6A19\u63A8\u958B\u5834\u666F\uFF0C\u9EDE\u64CA\u6703\u767C\u51FA\u885D\u64CA\u6CE2",
      windNote: "\u79FB\u52D5\u6307\u6A19\u6703\u628A\u5834\u666F\u5439\u52D5"
    },
    quality: {
      title: "\u756B\u8CEA",
      desc: "\u5E73\u6ED1\u5834\u666F\u7684\u5F71\u683C\u7387\u8207\u7B97\u7E6A\u89E3\u6790\u5EA6\u3002\u6DF7\u8272\u548C\u50CF\u7D20\u5834\u666F\u5728\u4EFB\u4F55\u7B49\u7D1A\u90FD\u5F88\u6E05\u6670\u3002",
      battery: "\u7701\u96FB",
      balanced: "\u5747\u8861",
      high: "\u9AD8"
    },
    toast: {
      label: "\u63D0\u793A\u4E3B\u984C\u8B8A\u66F4",
      desc: "\u7576 Hermes \u6216 /aether \u66F4\u63DB\u4F60\u7684\u4E3B\u984C\u6642\uFF0C\u986F\u793A\u9644\u6709\u5FA9\u539F\u6309\u9215\u7684\u7C21\u77ED\u901A\u77E5\u3002"
    },
    gallery: {
      title: "\u4E3B\u984C\u5EAB",
      desc: "\u9810\u8A2D\u4E3B\u984C\u3001Hermes \u70BA\u4F60\u88FD\u4F5C\u7684\u4E3B\u984C\u3001\u4F60\u5B89\u88DD\u7684\u5176\u4ED6\u5275\u4F5C\u8005\u7684\u4E3B\u984C\uFF0C\u4EE5\u53CA\u4E00\u500B\u7528\u4F86\u63CF\u8FF0\u65B0\u4E3B\u984C\u7684\u8F38\u5165\u6846\u3002",
      open: "\u958B\u555F\u4E3B\u984C\u5EAB"
    },
    section: {
      look: "\u5916\u89C0",
      speed: "\u6548\u80FD",
      more: "\u66F4\u591A"
    }
  },
  schedule: {
    toggle: "\u4F9D\u6642\u6BB5\u5207\u63DB\u4E3B\u984C",
    toggleDesc: "\u5728\u4F60\u7684\u6642\u5340\u88E1\uFF0C\u4E3B\u984C\u6703\u5728\u4E00\u5929\u4E2D\u81EA\u52D5\u5207\u63DB\u3002\u9032\u884C\u4E2D\u7684\u56DE\u8986\u6703\u5148\u5B8C\u6210\uFF0C\u7136\u5F8C\u5834\u666F\u6F38\u8B8A\u6210\u4E0B\u4E00\u500B\u3002\u4F60\u81EA\u5DF1\u9078\u64C7\u4E3B\u984C\u6642\uFF0C\u6392\u7A0B\u6703\u66AB\u505C\u5230\u4E0B\u4E00\u6B21\u5207\u63DB\u3002",
    two: "\u767D\u5929\u548C\u591C\u665A",
    three: "\u65E9\u6668\u3001\u508D\u665A\u3001\u591C\u665A",
    parts: "\u6642\u6BB5",
    partsDesc: "\u4E00\u5929\u5206\u6210\u5169\u6BB5\u6216\u4E09\u6BB5\u3002",
    keep: "\u4FDD\u7559\u76EE\u524D\u4E3B\u984C",
    computer: "\u9019\u53F0\u96FB\u8166",
    computerZone: "\u9019\u53F0\u96FB\u8166\uFF08{zone}\uFF09",
    paused: "\u56E0\u70BA\u4F60\u9078\u64C7\u4E86 {name} \u800C\u66AB\u505C\uFF0C\u5C07\u5728 {time} \u7E7C\u7E8C\u3002",
    until: "{part}\uFF1A{name}\uFF0C\u76F4\u5230 {time}\u3002",
    keeps: "{part}\uFF1A\u4FDD\u6301\u76EE\u524D\u4E3B\u984C\uFF0C\u76F4\u5230 {time}\u3002",
    resumeNow: "\u7ACB\u5373\u7E7C\u7E8C",
    startsAt: "{part}\u958B\u59CB\u6642\u9593",
    hours: "\u5C0F\u6642",
    minutes: "\u5206\u9418",
    themeOf: "{part}\u4E3B\u984C",
    slot: "{part}\uFF1A{name}",
    zone: "\u6642\u5340",
    zoneDesc: "\u9664\u975E\u4F60\u9078\u64C7\u6642\u5340\uFF0C\u5426\u5247\u8DDF\u96A8\u9019\u53F0\u96FB\u8166\u7684\u6642\u9418\u3002"
  },
  gallery: {
    sub: "Hermes \u7684\u52D5\u614B\u4E3B\u984C\u3002\u6311\u4E00\u500B\uFF0C\u6216\u63CF\u8FF0\u4F60\u60F3\u8981\u7684\u6A23\u5B50\uFF0CHermes \u6703\u5728\u4F60\u7684\u5C0D\u8A71\u5F8C\u65B9\u756B\u51FA\u914D\u8272\u548C\u52D5\u614B\u5834\u666F\u3002",
    canPaint: "Hermes \u53EF\u4EE5\u7E6A\u88FD\u4E3B\u984C",
    presetsOnly: "\u6B64\u8A2D\u5B9A\u6A94\u53EA\u6709\u9810\u8A2D\u4E3B\u984C",
    connecting: "\u9023\u7DDA\u4E2D",
    settingsAria: "Aether \u8A2D\u5B9A",
    describe: "\u63CF\u8FF0\u4E00\u500B\u4E3B\u984C",
    placeholder: "\u63CF\u8FF0\u4E00\u500B\u4E3B\u984C\uFF0CHermes \u6703\u628A\u5B83\u756B\u51FA\u4F86\u3002\u4E00\u7A2E\u5FC3\u60C5\u3001\u4E00\u500B\u5730\u65B9\u3001\u4E00\u7D44\u914D\u8272\u3001\u4E00\u7A2E\u8CEA\u611F...",
    make: "\u7522\u751F",
    noAgent: "\u6B64\u8A2D\u5B9A\u6A94\u672A\u555F\u7528\u4EE3\u7406\u7A0B\u5F0F\u90E8\u5206\uFF0C\u6240\u4EE5 Hermes \u66AB\u6642\u7121\u6CD5\u7E6A\u88FD\u65B0\u4E3B\u984C\u3002\u9810\u8A2D\u4E3B\u984C\u7167\u5E38\u53EF\u7528\u3002",
    ideas: {
      sunset: "\u6D77\u4E0A\u7DE9\u7DE9\u843D\u4E0B\u7684\u6DF7\u8272\u98A8\u683C\u5915\u967D",
      terminal: "\u6211\u7684\u7D42\u7AEF\u6A5F\uFF0C\u4F46\u662F\u7425\u73C0\u8272\u9084\u4E0B\u8457\u96E8",
      space: "\u6DF1\u7A7A\u3001\u5B89\u975C\u7684\u661F\u661F\u3001\u85CD\u66EC\u85CD",
      gold: "\u9ED1\u8272\u5927\u7406\u77F3\u4E0A\u7684\u91D1\u7B94",
      tokyo: "\u96E8\u591C\u7684\u6771\u4EAC\uFF0C\u9713\u8679\u5012\u5F71",
      forest: "\u9ECE\u660E\u6642\u5BE7\u975C\u7684\u68EE\u6797\uFF0C\u67D4\u548C\u7684\u7DB2\u9EDE"
    },
    yours: "\u4F60\u7684\u4E3B\u984C",
    yoursEmpty: "\u9084\u6C92\u6709\u3002\u5728\u4E0A\u65B9\u63CF\u8FF0\u4E00\u500B\u4E3B\u984C\uFF0C\u5728\u4EFB\u4F55\u5C0D\u8A71\u88E1\u544A\u8A34 Hermes \u4F60\u60F3\u8981\u4EC0\u9EBC\uFF0C\u6216\u6539\u4E00\u4E0B\u9810\u8A2D\u4E3B\u984C\u7684\u984F\u8272\u3002",
    community: "\u4F86\u81EA\u5176\u4ED6\u5275\u4F5C\u8005",
    communityNote: "\u4F86\u81EA\u4F60\u5B89\u88DD\u7684\u5176\u4ED6\u5916\u639B\u7A0B\u5F0F\u7684\u4E3B\u984C\u3002\u9EDE\u4E00\u4E0B\u5373\u53EF\u5207\u63DB\uFF0C\u6216\u70BA\u5B83\u7684\u5F37\u8ABF\u8272\u91CD\u65B0\u4E0A\u8272\u3002\u5B83\u5011\u4ECD\u662F\u5275\u4F5C\u8005\u7684\u4F5C\u54C1\uFF1A\u5834\u666F\u548C\u6A23\u5F0F\u5C6C\u65BC\u4ED6\u5011\u3002",
    winter: "\u51AC\u5B63",
    presets: "\u9810\u8A2D\u4E3B\u984C",
    turnOff: "\u95DC\u9589\u80CC\u666F",
    motionSettings: "\u52D5\u614B\u8207\u6307\u6A19\u8A2D\u5B9A",
    motionNote: "Hermes \u96B1\u85CF\u6642\u52D5\u614B\u6703\u66AB\u505C\uFF0C\u4E26\u9075\u5FAA\u7CFB\u7D71\u7684\u6E1B\u5C11\u52D5\u614B\u6548\u679C\u8A2D\u5B9A\u3002",
    applyTitle: "\u5957\u7528 {name}",
    customiseAria: "\u81EA\u8A02 {name}",
    customiseTitle: "\u81EA\u8A02\u984F\u8272\u8207\u6548\u679C",
    deleteAria: "\u522A\u9664 {name}",
    switchTo: "\u5207\u63DB\u5230 {name}",
    yourAccent: "\u4F60\u7684\u5F37\u8ABF\u8272",
    by: "\u4F5C\u8005\uFF1A{name}",
    byRecoloured: "\u4F5C\u8005\uFF1A{name}\uFF0C\u5DF2\u6539\u8272",
    byRecolouredYou: "\u4F5C\u8005\uFF1A{name}\uFF0C\u7531\u4F60\u6539\u8272",
    recolourAria: "\u70BA {name} \u6539\u8272",
    recolourTitle: "\u8B8A\u66F4\u5F37\u8ABF\u8272",
    pageAria: "\u958B\u555F {by} \u7684 {plugin} \u9801\u9762",
    pageTitle: "{by} \u7684\u9801\u9762",
    deleteRecolour: "\u522A\u9664\u9019\u500B\u6539\u8272"
  },
  editor: {
    title: "\u81EA\u8A02\uFF1A{name}",
    desc: "\u53EF\u4EE5\u8B8A\u66F4\u4EFB\u4F55\u984F\u8272\u6216\u6548\u679C\u3002Aether \u6703\u8B93\u6587\u5B57\u5728\u52D5\u614B\u5834\u666F\u4E0A\u4FDD\u6301\u6613\u8B80\uFF0C\u4E26\u544A\u8A34\u4F60\u5B83\u8ABF\u6574\u4E86\u4EC0\u9EBC\u3002",
    needsAgent: "\u5132\u5B58\u9700\u8981\u6B64\u8A2D\u5B9A\u6A94\u555F\u7528 Aether \u7684\u4EE3\u7406\u7A0B\u5F0F\u90E8\u5206\uFF08Hermes Market \u6216\u529F\u80FD\uFF0C\u7136\u5F8C\u5916\u639B\u7A0B\u5F0F\uFF0CAether\uFF09\u3002\u73FE\u5728\u5C31\u53EF\u4EE5\u8A66\u7528\u984F\u8272\uFF1B\u958B\u555F\u5F8C\u5373\u53EF\u5132\u5B58\u3002",
    checkFailed: "\u7121\u6CD5\u6AA2\u67E5\u9019\u4E9B\u984F\u8272\u3002",
    saveFailed: "\u7121\u6CD5\u5132\u5B58\u4E3B\u984C\u3002",
    readable: "\u76EE\u524D\u5C31\u5F88\u597D\u95B1\u8B80\uFF1A\u4E0D\u9700\u8981\u8ABF\u6574\u3002",
    extras: "\u6B64\u4E3B\u984C\u4E2D",
    extraSnow: "\u96EA\u8207\u971C",
    extraChatSnow: "\u8F38\u5165\u6846\u4E0A\u7684\u96EA",
    extraFrost: "\u5074\u908A\u6B04\u4E0A\u7684\u971C",
    extraWeather: "\u5929\u6C23",
    extraReactions: "\u4E92\u52D5\u53CD\u61C9",
    extraReactionsNote: "\u5728\u50B3\u9001\u3001\u5DE5\u5177\u547C\u53EB\u548C\u56DE\u8986\u6642\u505A\u51FA\u53CD\u61C9",
    extrasNote: "\u7ACB\u5373\u751F\u6548",
    checking: "\u6B63\u5728\u6AA2\u67E5\u6613\u8B80\u6027...",
    name: "\u540D\u7A31",
    rollTitle: "\u5F9E\u540C\u4E00\u7D44\u914D\u8272\u548C\u8AE7\u4E2D\u70BA {name} \u7522\u751F\u65B0\u984F\u8272\uFF0C\u4FDD\u7559\u5B83\u7684\u660E\u6697",
    roll: "\u96A8\u6A5F\u984F\u8272",
    harmonyNote: "\u4EE5{hue}\u70BA\u4E2D\u5FC3\u7684{harmony}\u914D\u8272\u3002",
    theme: "\u4E3B\u984C",
    background: "\u80CC\u666F",
    accent: "\u5F37\u8ABF\u8272",
    text: "\u6587\u5B57",
    textAuto: "\u6587\u5B57\uFF08\u81EA\u52D5\uFF09",
    scene: "\u5834\u666F\uFF0C\u5F9E\u67D4\u548C\u5230\u660E\u4EAE",
    sceneColour: "\u5834\u666F\u984F\u8272 {n}",
    addScene: "\u65B0\u589E\u5834\u666F\u984F\u8272",
    pick: "{label}\uFF1A\u9078\u64C7\u984F\u8272",
    hue: "{label}\uFF1A\u8272\u76F8",
    hex: "{label}\uFF1A\u5341\u516D\u9032\u4F4D\u503C",
    remove: "\u79FB\u9664{label}",
    reset: "\u91CD\u8A2D",
    saving: "\u6B63\u5728\u5132\u5B58...",
    update: "\u66F4\u65B0\u4E26\u5957\u7528",
    save: "\u5132\u5B58\u4E26\u5957\u7528",
    custom: "{name}\uFF08\u81EA\u8A02\uFF09",
    withFinish: "{name}\uFF0C{finish}",
    finish: "\u6548\u679C",
    size: "\u5927\u5C0F",
    finishSize: "\u6548\u679C\u5927\u5C0F",
    pattern: "\u5716\u6A23",
    ditherPattern: "\u6DF7\u8272\u5716\u6A23",
    finishes: {
      none: "\u5E73\u6ED1",
      dither: "\u6DF7\u8272",
      halftone: "\u7DB2\u9EDE",
      ascii: "ASCII",
      braille: "\u9EDE\u5B57",
      grain: "\u9846\u7C92",
      scanlines: "\u6383\u63CF\u7DDA",
      crt: "CRT",
      glitch: "\u6545\u969C",
      pixel: "\u50CF\u7D20"
    },
    finishWords: {
      none: "\u5E73\u6ED1",
      dither: "\u6DF7\u8272",
      halftone: "\u7DB2\u9EDE",
      ascii: "ASCII",
      braille: "\u9EDE\u5B57",
      grain: "\u9846\u7C92",
      scanlines: "\u6383\u63CF\u7DDA",
      crt: "CRT",
      glitch: "\u6545\u969C",
      pixel: "\u50CF\u7D20"
    },
    finishNotes: {
      none: "\u5E73\u6ED1\u7684\u984F\u8272\u3002",
      dither: "\u7528\u5834\u666F\u984F\u8272\u505A\u6709\u5E8F\uFF08Bayer\uFF09\u6DF7\u8272\uFF0C\u50CF\u7D20\u6E05\u6670\u3002",
      halftone: "\u4F9D\u4EAE\u5EA6\u6C7A\u5B9A\u5927\u5C0F\u7684\u5370\u5237\u7DB2\u9EDE\u3002",
      ascii: "\u7528\u6587\u5B57\u5B57\u5143\u756B\u51FA\u7684\u5834\u666F\u3002",
      grain: "\u5E36\u5E95\u7247\u9846\u7C92\u7684\u5E73\u6ED1\u984F\u8272\u3002",
      braille: "\u7528\u9EDE\u5B57\u9EDE\u756B\u51FA\u7684\u5834\u666F\uFF0C\u5E36\u6DF7\u8272\u3002",
      scanlines: "\u5E36\u6383\u63CF\u7DDA\u7684\u5E73\u6ED1\u984F\u8272\u3002",
      crt: "\u8001\u5F0F\u87A2\u5E55\uFF1A\u6383\u63CF\u7DDA\u3001\u87A2\u5149\u7C89\u906E\u7F69\u3001\u8272\u908A\u3001\u66F2\u9762\u73BB\u7483\u3002",
      glitch: "\u4E7E\u6DE8\u7684\u756B\u9762\uFF0C\u6BCF\u9694\u5E7E\u79D2\u51FA\u73FE\u77ED\u66AB\u7684\u8A0A\u865F\u4E2D\u65B7\u3002",
      pixel: "\u4E0D\u5E36\u6DF7\u8272\u7684\u7C97\u5927\u99AC\u8CFD\u514B\u50CF\u7D20\u3002"
    },
    patterns: {
      bayer2: "Bayer 2",
      bayer4: "Bayer 4",
      bayer8: "Bayer 8",
      noise: "\u85CD\u96DC\u8A0A"
    },
    harmonies: {
      analogous: "\u985E\u4F3C\u8272",
      complementary: "\u4E92\u88DC\u8272",
      split: "\u5206\u88C2\u4E92\u88DC\u8272",
      triadic: "\u4E09\u89D2\u8272",
      monochrome: "\u55AE\u8272"
    },
    hues: {
      pink: "\u7C89\u7D05\u8272",
      red: "\u7D05\u8272",
      orange: "\u6A58\u8272",
      gold: "\u91D1\u8272",
      yellow: "\u9EC3\u8272",
      green: "\u7DA0\u8272",
      teal: "\u85CD\u7DA0\u8272",
      cyan: "\u9752\u8272",
      blue: "\u85CD\u8272",
      violet: "\u7D2B\u8272",
      magenta: "\u6D0B\u7D05"
    }
  },
  recolour: {
    title: "\u6539\u8272\uFF1A{name}",
    experimental: "\u5BE6\u9A57\u6027",
    experimentalTitle: "\u70BA\u5176\u4ED6\u5275\u4F5C\u8005\u7684\u4E3B\u984C\u6539\u8272\u662F\u5BE6\u9A57\u6027\u529F\u80FD",
    desc: "\u70BA\u6309\u9215\u3001\u9023\u7D50\u548C\u9192\u76EE\u6A19\u793A\u9078\u64C7\u65B0\u7684\u5F37\u8ABF\u8272\u3002\u5176\u9918\u90E8\u5206\u4FDD\u6301\u5275\u4F5C\u8005\u7684\u539F\u6A23\uFF0C\u6539\u8272\u53EA\u6703\u5132\u5B58\u5728\u9019\u53F0\u96FB\u8166\u4E0A\u3002\u70BA\u5176\u4ED6\u5275\u4F5C\u8005\u7684\u4E3B\u984C\u6539\u8272\u662F\u5BE6\u9A57\u6027\u529F\u80FD\uFF1A\u5982\u679C\u770B\u8D77\u4F86\u4E0D\u5C0D\u52C1\uFF0C\u522A\u9664\u6539\u8272\u5373\u53EF\u56DE\u5230\u539F\u7248\u3002",
    accents: "\u5F37\u8ABF\u8272",
    any: "\u4EFB\u610F\u984F\u8272",
    chooseAny: "\u9078\u64C7\u4EFB\u610F\u5F37\u8ABF\u8272",
    button: "\u6309\u9215",
    link: "\u9192\u76EE\u6A19\u793A\u7684\u9023\u7D50",
    own: "\u9019\u662F {name} \u672C\u8EAB\u7684\u5F37\u8ABF\u8272\u3002",
    showing: "\u5F8C\u65B9\u7684\u8996\u7A97\u986F\u793A\u7684\u662F\u4EE5{colour}\u70BA\u5F37\u8ABF\u8272\u7684 {name}\u3002",
    pickToSee: "\u9078\u4E00\u500B\u984F\u8272\uFF0C\u770B\u770B {name} \u7528\u5B83\u7684\u6A23\u5B50\u3002",
    save: "\u5132\u5B58\u4E26\u5207\u63DB",
    swatches: {
      mono: "\u9ED1\u767D",
      green: "GitHub \u7DA0",
      cyan: "\u8CFD\u535A\u9752",
      blue: "Nous \u85CD",
      violet: "\u7D2B\u5916",
      pink: "\u82AD\u6BD4\u7C89",
      red: "\u96FB\u5149\u7D05",
      orange: "\u5B89\u5168\u6A58"
    }
  },
  agent: {
    applied: "\u5DF2\u5728\u986F\u793A\u6B64\u5C0D\u8A71\u7684 Hermes Desktop \u8996\u7A97\u4E2D\u5957\u7528\u3002",
    pending: "\u5DF2\u5132\u5B58\u3002\u76EE\u524D\u6C92\u6709 Hermes Desktop \u8996\u7A97\u5728\u986F\u793A\u6B64\u5C0D\u8A71\uFF0CHermes Desktop \u4E0B\u6B21\u9023\u7DDA\u5230\u6B64\u8A2D\u5B9A\u6A94\u6642\u6703\u5957\u7528\u3002",
    list: "Aether \u4E3B\u984C\uFF08\u7528 /aether <name> \u5957\u7528\uFF0C\u6216\u7528 /aether off \u95DC\u9589\uFF09\uFF1A",
    offChoice: "\u56DE\u5230\u4E0A\u4E00\u500B\u4E3B\u984C",
    pick: "\u9078\u64C7\u4E00\u500B\u52D5\u614B\u4E3B\u984C",
    usage: "\u7528\u6CD5\uFF1A/aether <name> | /aether off | /aether list | /aether schedule\u3002\u4E5F\u53EF\u4EE5\u76F4\u63A5\u544A\u8A34 Hermes \u4F60\u60F3\u8981\u7684\u6A23\u5B50\u3002",
    scheduleUsage: "\u7528\u6CD5\uFF1A/aether schedule [on | off | resume]",
    scheduleNeedsDesktop: "\u5728 Hermes Desktop \u4E2D\u958B\u555F\u6B64\u5C0D\u8A71\u4EE5\u8B8A\u66F4\u4E3B\u984C\u6392\u7A0B\u3002",
    scheduleOpen: "\u5DF2\u5728 Aether \u8A2D\u5B9A\u4E2D\u958B\u555F\u4E3B\u984C\u6392\u7A0B\u3002",
    scheduleOn: "\u4E3B\u984C\u6392\u7A0B\u5DF2\u958B\u555F\u3002",
    scheduleOff: "\u4E3B\u984C\u6392\u7A0B\u5DF2\u95DC\u9589\u3002",
    scheduleResume: "\u4E3B\u984C\u6392\u7A0B\u5DF2\u7E7C\u7E8C\u3002",
    offLive: "Aether \u80CC\u666F\u5DF2\u95DC\u9589\u3002",
    offPending: "Hermes Desktop \u9023\u7DDA\u5F8C\u6703\u95DC\u9589\u80CC\u666F\u3002",
    unknown: "\u6C92\u6709\u540D\u70BA {name} \u7684 Aether \u4E3B\u984C\u3002\u8A66\u8A66 /aether list\u3002",
    themeSet: "Aether\uFF1A{name}\u3002",
    notes: {
      text: "\u6587\u5B57",
      mutedText: "\u6B21\u8981\u6587\u5B57",
      accentName: "\u5F37\u8ABF\u8272",
      lightened: "{name}\u5DF2\u5F9E {old} \u8ABF\u4EAE\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u6613\u8B80\uFF08{ratio}:1\uFF09\u3002",
      darkened: "{name}\u5DF2\u5F9E {old} \u8ABF\u6697\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u6613\u8B80\uFF08{ratio}:1\uFF09\u3002",
      accentLightened: "{name}\u5DF2\u5F9E {old} \u8ABF\u4EAE\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u9192\u76EE\uFF08{ratio}:1\uFF09\u3002",
      accentDarkened: "{name}\u5DF2\u5F9E {old} \u8ABF\u6697\u5230 {new}\uFF0C\u4EE5\u4FBF\u5728\u80CC\u666F\u4E0A\u4FDD\u6301\u9192\u76EE\uFF08{ratio}:1\uFF09\u3002",
      backgroundDarker: "\u80CC\u666F\u5DF2\u5F9E {old} \u8ABF\u6697\u5230 {new}\uFF1A\u5728\u4E2D\u9593\u8272\u8ABF\u4E0A\u6587\u5B57\u7121\u6CD5\u4FDD\u6301\u6613\u8B80\u3002\u8272\u76F8\u7DAD\u6301\u4E0D\u8B8A\u3002",
      backgroundLighter: "\u80CC\u666F\u5DF2\u5F9E {old} \u8ABF\u4EAE\u5230 {new}\uFF1A\u5728\u4E2D\u9593\u8272\u8ABF\u4E0A\u6587\u5B57\u7121\u6CD5\u4FDD\u6301\u6613\u8B80\u3002\u8272\u76F8\u7DAD\u6301\u4E0D\u8B8A\u3002",
      glass: "\u5834\u666F\u4E0A\u7684\u73BB\u7483\u7A0D\u5FAE\u52A0\u539A\u4E86\uFF08{old} \u5230 {new}\uFF09\uFF0C\u8B93\u6587\u5B57\u5728\u6700\u4EAE\u8655\u4E5F\u4FDD\u6301\u6613\u8B80\uFF08{ratio}:1\uFF09\u3002",
      softened: "\u5834\u666F\u592A\u4EAE\uFF0C\u6587\u5B57\u7121\u6CD5\u4FDD\u6301\u6613\u8B80\uFF0C\u6240\u4EE5\u73BB\u7483\u5DF2\u8ABF\u5230\u6700\u539A\uFF0C\u5834\u666F\u984F\u8272\u5411\u80CC\u666F\u67D4\u5316\u4E86 {percent}%\u3002",
      presetName: "\u5DF2\u53E6\u5B58\u70BA {name}\uFF1A{preset} \u662F\u9810\u8A2D\u4E3B\u984C\uFF0C\u9810\u8A2D\u4E3B\u984C\u6703\u4FDD\u7559\u81EA\u5DF1\u7684\u540D\u7A31\u3002",
      textPicked: "\u5DF2\u70BA\u65B0\u80CC\u666F\u9078\u597D\u6587\u5B57\u984F\u8272\u3002",
      calmest: "\u5834\u666F\u4E2D\u6700\u67D4\u548C\u7684\u984F\u8272\u73FE\u5728\u8207\u65B0\u80CC\u666F\u4E00\u81F4\u3002"
    }
  },
  presets: {
    "aether-olympus": "\u96F2\u7AEF\u4E4B\u4E0A\u7684\u795E\u6BBF\uFF0C\u5C4B\u9802\u88AB\u96D5\u523B\u592A\u967D\u7684\u5149\u8292\u6258\u8D77\uFF0CNous \u85CD\u914D\u91D1\u8272",
    "aether-cyanotype": "Nous \u85CD\u58A8\u6C34\u9EDE\u67D3\u5728\u7D19\u4E0A\uFF0C\u50CF\u4E00\u5F35\u4ECD\u5728\u986F\u5F71\u7684\u76F8\u7247\u822C\u6F02\u6D6E",
    "aether-aether": "\u6975\u5149\u5728\u96EA\u5CF0\u4E0A\u5283\u51FA\u5F27\u7DDA\uFF0C\u5012\u6620\u5728\u5BE7\u975C\u7684\u9AD8\u5C71\u6E56\u4E2D",
    "aether-alpenglow": "\u7FA4\u5C71\u6F38\u96B1\u65BC\u7D2B\u8272\u66AE\u8272\uFF0C\u5C71\u8C37\u9727\u6C23\u5728\u5176\u9593\u98C4\u76EA",
    "aether-event-horizon": "\u62AB\u8457\u81EA\u8EAB\u5149\u8292\u7684\u9ED1\u6D1E\uFF1A\u5438\u7A4D\u76E4\u5F4E\u6210\u4E00\u5708\u71C3\u71D2\u7684\u5149\u74B0",
    "aether-earthrise": "\u9ECE\u660E\u5F9E\u4E16\u754C\u7684\u908A\u7DE3\u7834\u66C9\uFF0C\u591C\u534A\u7403\u4E0A\u57CE\u5E02\u71C8\u706B\u9EDE\u9EDE",
    "aether-selene": "\u6EFF\u6708\u5728\u5BE7\u975C\u7684\u591C\u6D77\u4E0A\u92EA\u51FA\u4E00\u689D\u5149\u8DEF",
    "aether-mirage": "\u9EC3\u91D1\u6642\u523B\u7684\u6C99\u4E18\uFF0C\u98A8\u628A\u6C99\u5F9E\u6C99\u810A\u4E0A\u5439\u6563",
    "aether-above-the-clouds": "\u6668\u5149\u4E2D\u7684\u96F2\u6D77\uFF0C\u5F9E\u9760\u7A97\u5EA7\u4F4D\u671B\u51FA\u53BB",
    "aether-after-hours": "\u96E8\u4E2D\u7684\u9713\u8679\u4E4B\u57CE\uFF0C\u7A97\u5149\u5012\u6620\u5728\u6FD5\u6F09\u6F09\u7684\u8857\u4E0A",
    "aether-hanami": "\u982D\u9802\u7684\u6AFB\u82B1\u679D\u548C\u5728\u6625\u5149\u4E2D\u98C4\u843D\u7684\u82B1\u74E3",
    "aether-helios": "\u7121\u76E1\u7DB2\u683C\u4E0A\u7684\u689D\u7D0B\u592A\u967D\uFF0C\u50CF\u8001\u5F0F\u8857\u6A5F\u4E00\u6A23\u505A\u4E86\u6DF7\u8272",
    "aether-talaria": "\u9280\u8272\u96D9\u7FFC\u5168\u901F\u63A0\u904E\u96F2\u6D77\uFF0C\u7FBD\u6BDB\u88AB\u98A8\u6495\u843D",
    "aether-styx": "\u5E7D\u6697\u6CB3\u6D41\u7684\u7B49\u9AD8\u7DDA\u7DE9\u7DE9\u6F02\u79FB\uFF0CHermes \u6307\u5F15\u6E21\u6CB3\u7684\u8DEF",
    "aether-phosphor": "\u7D93\u5178\u7684 Hermes \u7425\u73C0\u8272\u7D42\u7AEF\u6A5F\uFF0C\u5B57\u5143\u5982\u96E8\u843D\u4E0B",
    "aether-caduceus-gold": "\u706B\u82B1\u5728 Hermes \u65D7\u5E5F\u7684\u91D1\u9285\u8272\u4E2D\u5347\u8D77\uFF0C\u50CF\u7D20\u6DF7\u8272",
    "aether-folio": "\u7D19\u4E0A\u4EE5\u4E00\u4F4D\u5143\u8272\u58A8\u6C34\u756B\u51FA\u7684\u7FA4\u5C71\uFF0C\u50CF\u4E00\u9801\u820A\u91CE\u5916\u7B46\u8A18",
    "aether-pocket": "\u56DB\u7A2E\u638C\u6A5F\u7DA0\u8272\u7684\u6708\u591C\u6D77\u9762\uFF0C\u7C97\u7377\u53C8\u61F7\u820A",
    "aether-solstice": "\u5967\u6797\u5E15\u65AF\u6700\u6F2B\u9577\u7684\u591C\uFF0CHermes \u6D77\u8ECD\u85CD\uFF1A\u795E\u6BBF\u4E0A\u7A4D\u96EA\uFF0C\u592A\u967D\u7684\u7B2C\u4E00\u62B9\u91D1\u8272\u6B63\u5728\u56DE\u4F86",
    "aether-hestia": "\u7076\u795E\u4E4B\u706B\u71C3\u5728\u77F3\u780C\u7210\u7076\u88E1\uFF0C\u78DA\u4E0A\u6696\u5149\uFF0C\u7A97\u4E0A\u7D50\u971C",
    "aether-boreas": "\u5317\u98A8\u5439\u904E\u7FA4\u5C71\uFF1A\u7D19\u4E0A\u58A8\u8272\u8207\u6DE1\u85CD\u7684\u66B4\u98A8\u96EA",
    "aether-hyperborea": "\u5317\u98A8\u4E4B\u5916\u7684\u571F\u5730\uFF1A\u4E09\u91CD\u6975\u5149\u7C3E\u5E55\u5782\u5728\u96EA\u539F\u548C\u677E\u6A39\u5C71\u810A\u4E4B\u4E0A",
    "aether-saturnalia": "\u5E73\u5B89\u591C\uFF1A\u7DB4\u8457\u661F\u661F\u3001\u5806\u6EFF\u79AE\u7269\u7684\u8056\u8A95\u6A39\uFF0C\u8986\u96EA\u7684\u5C4B\u9802\uFF0C\u50B3\u9001\u6642\u96EA\u6A47\u5F9E\u6708\u4EAE\u524D\u98DB\u904E",
    "aether-kairos": "\u795E\u6BBF\u4E4B\u57CE\u7684\u5348\u591C\uFF0C\u70BA\u6070\u597D\u7684\u6642\u523B\u65BD\u653E\u7684\u7159\u706B\uFF0C\u737B\u7D66\u8DE8\u5E74\u591C",
    "aether-pocket-winter": "\u56DB\u7A2E\u638C\u6A5F\u7DA0\u8272\u7684\u96EA\u666F\uFF0C\u677E\u6A39\u548C\u4F4E\u5782\u7684\u6708\u4EAE",
    "aether-evergreen-folio": "\u6696\u8272\u7D19\u4E0A\u67D4\u548C\u7DA0\u58A8\u756B\u51FA\u7684\u677E\u6797\uFF0C\u6797\u908A\u4E00\u5EA7\u5C0F\u5C4B\uFF0C\u50CF\u4E00\u672C\u51AC\u65E5\u91CE\u5916\u7B46\u8A18"
  }
};

// desktop-src/locales.js
var LOCALES = { ar: ar_default, de: de_default, en: en_default, es: es_default, fr: fr_default, ja: ja_default, ru: ru_default, zh: zh_default, "zh-hant": zh_hant_default };

// desktop-src/i18n.js
var PLUGIN_ID = "aether";
var PLACEHOLDER = /\{(\w+)\}/g;
function fill(text, vars) {
  return String(text).replace(
    PLACEHOLDER,
    (all, name) => vars && vars[name] !== void 0 && vars[name] !== null ? String(vars[name]) : all
  );
}
function compile(tree) {
  const out = {};
  for (const [key, value] of Object.entries(tree || {})) {
    if (value && typeof value === "object") out[key] = compile(value);
    else if (typeof value === "string") out[key] = value.includes("{") ? (vars) => fill(value, vars) : value;
  }
  return out;
}
var BUNDLES = Object.fromEntries(Object.entries(LOCALES).map(([id, tree]) => [id, compile(tree)]));
function lookup(tree, key) {
  return key.split(".").reduce((node, part) => node && typeof node === "object" ? node[part] : void 0, tree);
}
function english(key, vars) {
  const value = lookup(LOCALES.en, key);
  return typeof value === "string" ? fill(value, vars) : key;
}
var plugin = null;
function bindI18n(ctx) {
  plugin = ctx && ctx.i18n && typeof ctx.i18n.register === "function" ? ctx.i18n : null;
  if (plugin) plugin.register(BUNDLES);
}
function t(key, vars) {
  return plugin && typeof plugin.t === "function" ? plugin.t(key, vars) : english(key, vars);
}
function onLocaleChange(listener) {
  return plugin && typeof plugin.onLocaleChange === "function" ? plugin.onLocaleChange(listener) : () => {
  };
}
var useEnglish = () => english;
var useT = typeof sdk.usePluginI18n === "function" ? () => sdk.usePluginI18n(PLUGIN_ID) : useEnglish;
function describe(record, tr) {
  if (!record) return "";
  if (record.source === "preset") {
    const key = `presets.${record.slug}`;
    const text = tr(key);
    if (text && text !== key) return text;
  }
  return record.description || "";
}

// desktop-src/timetable.js
var SLOT_NAMES = ["Morning", "Evening", "Night"];
var DEFAULT_SCHEDULE = {
  on: false,
  zone: "",
  slots: [
    { at: "07:00", theme: "" },
    { at: "19:00", theme: "" }
  ],
  hold: ""
};
var TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
function minutesOf(at) {
  const match = TIME.exec(typeof at === "string" ? at : "");
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1;
}
function formatMinutes(total) {
  const m = (Math.round(total) % 1440 + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
function validZone(zone) {
  if (!zone) return true;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}
function cleanSchedule(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const slots = (Array.isArray(src.slots) ? src.slots : DEFAULT_SCHEDULE.slots).filter((slot) => slot && minutesOf(slot.at) >= 0).map((slot) => ({ at: slot.at, theme: typeof slot.theme === "string" ? slot.theme : "" }));
  const unique = [];
  for (const slot of slots) if (unique.length < 3 && !unique.some((other) => other.at === slot.at)) unique.push(slot);
  unique.sort((a, b) => minutesOf(a.at) - minutesOf(b.at));
  while (unique.length < 2) {
    const fallback = DEFAULT_SCHEDULE.slots.find((slot) => !unique.some((other) => other.at === slot.at));
    unique.push({ ...fallback || { at: formatMinutes(minutesOf(unique[0].at) + 720), theme: "" } });
    unique.sort((a, b) => minutesOf(a.at) - minutesOf(b.at));
  }
  return {
    on: src.on === true,
    zone: typeof src.zone === "string" && validZone(src.zone) ? src.zone : "",
    slots: unique,
    hold: typeof src.hold === "string" ? src.hold : "",
    done: typeof src.done === "string" ? src.done : ""
  };
}
function activeIndex(slots, minutes) {
  let index = slots.length - 1;
  for (let i = 0; i < slots.length; i++) if (minutesOf(slots[i].at) <= minutes) index = i;
  return index;
}
function slotWindow(slots, minutes) {
  const index = activeIndex(slots, minutes);
  const start = minutesOf(slots[index].at);
  const next = slots[(index + 1) % slots.length];
  const end = minutesOf(next.at);
  const left = (end - minutes + 1440) % 1440 || 1440;
  const since = (minutes - start + 1440) % 1440;
  return { index, start, end, left, since };
}
function slotKey(schedule, clock) {
  const minutes = clock.hour * 60;
  const { index, since } = slotWindow(schedule.slots, minutes);
  const day = clock.doy - (since > minutes ? 1 : 0);
  return `${clock.year}-${day}:${index}:${schedule.slots[index].at}`;
}

// desktop-src/schedule.js
function scheduleNow(date = /* @__PURE__ */ new Date()) {
  const schedule = cleanSchedule($settings.get().schedule);
  const clock = readClock(date, schedule.zone || void 0);
  const minutes = clock.hour * 60;
  const view = slotWindow(schedule.slots, minutes);
  return { schedule, clock, minutes, ...view, key: slotKey(schedule, clock), held: Boolean(schedule.hold) && schedule.hold === slotKey(schedule, clock) };
}
function setSchedule(patch) {
  const current = cleanSchedule($settings.get().schedule);
  updateSettings({ schedule: cleanSchedule({ ...current, ...patch }) });
}
function resumeSchedule() {
  setSchedule({ hold: "" });
  engine.check(true);
}
function isBusy(state) {
  if (!state) return false;
  const map = state.busyBySession && typeof state.busyBySession.get === "function" ? state.busyBySession.get() : null;
  if (map && Object.values(map).some(Boolean)) return true;
  return Boolean(state.busy && state.busy.get && state.busy.get());
}
var ScheduleEngine = class {
  constructor() {
    this.ctx = null;
    this.state = null;
    this.applying = "";
    this.lastKey = "";
    this.applyingToken = "";
    this.waiting = false;
    this.quietUntil = 0;
  }
  wire(ctx, sdk2) {
    this.quietUntil = performance.now() + 4e3;
    this.ctx = ctx;
    this.state = sdk2.host && sdk2.host.state;
    const check = () => this.check(false);
    ctx.setInterval(check, 3e4);
    ctx.addEventListener(window, "focus", check);
    ctx.addEventListener(document, "visibilitychange", check);
    const offTheme = $themeName.subscribe((name) => this.onTheme(name));
    const offSettings = $settings.subscribe(() => this.check(false));
    ctx.onDispose(() => {
      offTheme();
      offSettings();
    });
    const watch2 = (atom) => atom && typeof atom.subscribe === "function" ? atom.subscribe(() => this.waiting && this.check(false)) : () => {
    };
    const offBusy = [watch2(this.state && this.state.busyBySession), watch2(this.state && this.state.busy)];
    ctx.onDispose(() => offBusy.forEach((off) => off()));
    ctx.setTimeout(check, 1500);
  }
  onTheme(name) {
    if (!name) return;
    if (this.applying) {
      const mine = sameTheme(name, this.applying);
      if (mine) setSchedule({ done: this.applyingToken });
      if (mine || performance.now() > this.applyingSince + 5e3) this.applying = "";
      if (mine) return;
    }
    if (performance.now() < this.quietUntil) return;
    const now = scheduleNow();
    if (!now.schedule.on || !this.lastKey) return;
    const wanted = now.schedule.slots[now.index].theme;
    if (!wanted || sameTheme(name, wanted) || now.held) return;
    setSchedule({ hold: now.key });
  }
  check(force) {
    const now = scheduleNow();
    const { schedule, key } = now;
    if (!schedule.on) {
      this.lastKey = "";
      return;
    }
    if (schedule.hold && schedule.hold !== key && !force) setSchedule({ hold: "" });
    const wanted = schedule.slots[now.index].theme;
    const token = `${key}|${wanted}`;
    this.lastKey = key;
    if (now.held && wanted && sameTheme($themeName.get(), wanted)) {
      setSchedule({ hold: "" });
      return;
    }
    if (!wanted || schedule.done === token && !force || now.held && !force) {
      this.waiting = false;
      return;
    }
    if (sameTheme($themeName.get(), wanted)) {
      this.waiting = false;
      setSchedule({ done: token });
      return;
    }
    if (isBusy(this.state)) {
      this.waiting = true;
      return;
    }
    this.waiting = false;
    this.applying = wanted;
    this.applyingToken = token;
    this.applyingSince = performance.now();
    backdrop.slowNext = wanted.startsWith("aether-");
    request(wanted);
  }
};
var engine = new ScheduleEngine();
function wireSchedule(ctx, sdk2) {
  engine.wire(ctx, sdk2);
}
function runScheduleCommand(mode, openSettings2) {
  if (mode === "off") return setSchedule({ on: false, hold: "" });
  if (mode === "resume") return resumeSchedule();
  setSchedule({ on: true });
  if (mode === "open" && openSettings2) openSettings2();
}

// desktop-src/sync.js
var PLUGIN_ID2 = "aether";
var registered = /* @__PURE__ */ new Map();
var ctxRef = null;
function bindSync(ctx) {
  ctxRef = ctx;
}
function later(fn, ms) {
  return ctxRef ? ctxRef.setTimeout(fn, ms) : () => {
  };
}
function registerThemes(catalog) {
  if (!ctxRef) return;
  for (const [slug, record] of Object.entries(catalog)) {
    const seen = registered.get(slug);
    if (seen && seen.updated_at === record.updated_at) continue;
    if (seen) seen.dispose();
    const dispose = ctxRef.register({ id: `theme-${slug}`, area: sdk.THEMES_AREA, data: record.theme });
    registered.set(slug, { updated_at: record.updated_at, dispose });
  }
  for (const [slug, entry] of registered) {
    if (!catalog[slug]) {
      entry.dispose();
      registered.delete(slug);
    }
  }
}
function request(name, theme, attempt = 0) {
  if (sdk.requestTheme(name)) return true;
  if (attempt < 8 && ctxRef) ctxRef.setTimeout(() => request(name, theme, attempt + 1), 40);
  return false;
}
function applyRecord(record, { origin = "user", toast = true } = {}) {
  if (!record || !record.slug) return;
  const current = $themeName.get();
  if (current && !isAetherName(current)) setPreviousTheme(current);
  if (current && current !== record.slug) rememberReplaced(record.slug, current);
  rememberRecords([record]);
  registerThemes($catalog.get());
  request(record.slug);
  if (toast && $settings.get().toast && origin !== "user") {
    const back = undoTarget(record.slug);
    sdk.host.notify({
      kind: "info",
      icon: "sparkle",
      title: "Aether",
      message: t("notice.isOn", { name: record.label }),
      meta: describe(record, t),
      durationMs: 7e3,
      action: { label: t("common.undo"), onClick: () => request(back) },
      secondaryAction: { label: t("common.gallery"), onClick: () => sdk.host.navigate("/aether") }
    });
  }
}
function undo(slug) {
  request(undoTarget(slug));
}
function turnOff() {
  const back = previousTheme() || "nous";
  if (isAetherName($themeName.get())) request(back);
}
async function deleteSaved(slug) {
  if (!slug || !$catalog.get()[slug] || $catalog.get()[slug].source === "preset") return;
  if (sameTheme($themeName.get(), slug)) turnOff();
  forgetRecord(slug);
  registerThemes($catalog.get());
  try {
    await sdk.host.request(`plugin.${PLUGIN_ID2}.delete`, { slug });
  } catch {
  }
}
function previewColours(params) {
  return sdk.host.request(`plugin.${PLUGIN_ID2}.preview`, params);
}
async function saveColours(params) {
  const out = await sdk.host.request(`plugin.${PLUGIN_ID2}.save`, params);
  if (out && out.ok && out.record) applyRecord(out.record, { origin: "editor" });
  return out;
}
function handleEvent(event) {
  const payload = event && event.payload || {};
  if (payload.action === "apply" && payload.record) applyRecord(payload.record, { origin: payload.origin || "agent" });
  else if (payload.action === "off") turnOff();
  else if (payload.action === "schedule") runScheduleCommand(payload.mode, openSettings);
}
var syncing = null;
var retryCtx = null;
var retries = 0;
var retrying = false;
function sync() {
  if (syncing) return syncing;
  syncing = (async () => {
    try {
      const state = await sdk.host.request(`plugin.${PLUGIN_ID2}.state`, {});
      $agentHalf.set(true);
      retries = 0;
      if (state && Array.isArray(state.themes)) {
        rememberRecords(state.themes);
        registerThemes($catalog.get());
      }
      const pending2 = state && state.pending;
      if (pending2 && pending2.id && !seenPending(pending2.id)) {
        markPendingSeen(pending2.id);
        if (pending2.action === "off") turnOff();
        else if (pending2.slug && $catalog.get()[pending2.slug]) applyRecord($catalog.get()[pending2.slug], { origin: "pending" });
        sdk.host.request(`plugin.${PLUGIN_ID2}.ack`, { id: pending2.id }).catch(() => {
        });
      }
    } catch {
      $agentHalf.set(false);
      if (retryCtx && !retrying) {
        retries += 1;
        retrying = true;
        retryCtx.setTimeout(() => {
          retrying = false;
          sync();
        }, Math.min(15e3, 700 * retries));
      }
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}
function wireSync(ctx) {
  retryCtx = ctx;
  retries = 0;
  ctx.onEvent(`plugin.${PLUGIN_ID2}.theme`, handleEvent);
  ctx.onEvent("tool.complete", (event) => {
    const p = event && event.payload || {};
    const name = p.name || p.tool_name || p.tool || "";
    if (typeof name === "string" && name.startsWith("aether_")) ctx.setTimeout(() => sync(), 150);
  });
  let lastGateway = "";
  let lastProfile = "";
  const unGateway = sdk.host.state.gateway.subscribe((state) => {
    if (state === "open" && lastGateway !== "open") sync();
    lastGateway = state;
  });
  const unProfile = sdk.host.state.profile.subscribe((profile) => {
    if (lastProfile && profile !== lastProfile) sync();
    lastProfile = profile;
  });
  ctx.onDispose(unGateway);
  ctx.onDispose(unProfile);
  ctx.onDispose(() => {
    retryCtx = null;
    for (const entry of registered.values()) entry.dispose();
    registered.clear();
  });
}
function openSettings() {
  sdk.host.navigate(sdk.pluginSettingsHref ? sdk.pluginSettingsHref(PLUGIN_ID2) : "/settings");
}

// desktop-src/community.js
var PLUGIN_ID3 = "aether";
var HERMES_THEMES = /* @__PURE__ */ new Set([
  "nous",
  "nous-alt",
  "github",
  "catppuccin",
  "everforest",
  "solarized",
  "classic",
  "midnight",
  "ember",
  "mono",
  "cyberpunk",
  "slate"
]);
var EMPTY = { themes: {}, plugins: {} };
var ours = (name) => HERMES_THEMES.has(name) || isAetherName(name);
function candidateNames(list) {
  const out = [];
  for (const { name } of list) {
    if (!name || ours(name)) continue;
    const parts2 = accentParts(name);
    if (parts2 && ours(parts2.base)) continue;
    out.push(name);
  }
  return out;
}
var asked = "";
var pending = null;
function lookUp({ force = false } = {}) {
  if (pending) return;
  pending = later(() => {
    pending = null;
    const names = candidateNames($themeList.get());
    const key = [...names].sort().join("\n");
    if (!force && key === asked) return;
    asked = key;
    if (!names.length) {
      $community.set(EMPTY);
      return;
    }
    sdk.host.request(`plugin.${PLUGIN_ID3}.community`, { names }).then((out) => {
      if (out && out.ok) $community.set({ themes: out.themes || {}, plugins: out.plugins || {} });
    }).catch(() => {
      asked = "";
    });
  }, 250);
}
var $communityThemes = sdk.computed([$themeList, $community, $recolours], (list, community, recolours) => {
  const listed = new Map(list.map((t2) => [t2.name, t2]));
  const bases = [];
  const variants = /* @__PURE__ */ new Map();
  for (const [name, pluginId] of Object.entries(community.themes || {})) {
    const plugin2 = (community.plugins || {})[pluginId];
    const theme = listed.get(name);
    if (!plugin2 || !theme) continue;
    const parts2 = accentParts(name);
    if (parts2) continue;
    bases.push({ name, label: theme.label, description: theme.description, plugin: plugin2 });
  }
  const known = new Set(bases.map((b) => b.name));
  const addVariant = (name, label, mine) => {
    const parts2 = accentParts(name);
    if (!parts2 || !known.has(parts2.base)) return;
    const row = variants.get(parts2.base) || [];
    if (row.some((v) => v.name === name)) return;
    row.push({ name, label, hex: parts2.hex, mine });
    variants.set(parts2.base, row);
  };
  for (const theme of Object.values(recolours)) addVariant(theme.name, theme.label, true);
  for (const theme of list) addVariant(theme.name, theme.label, false);
  bases.sort((a, b) => (a.plugin.author || "").localeCompare(b.plugin.author || "") || a.label.localeCompare(b.label));
  const out = [];
  for (const base of bases) {
    out.push(base);
    for (const v of (variants.get(base.name) || []).sort((a, b) => a.label.localeCompare(b.label))) {
      out.push({ ...v, base: base.name, description: base.description, plugin: base.plugin });
    }
  }
  return out;
});
function openRecolour(name, hex = null) {
  $recolouring.set(name ? { name, hex } : null);
}
function closeRecolour() {
  $recolouring.set(null);
}
function switchTo(name) {
  request(name);
}
var registered2 = /* @__PURE__ */ new Map();
var ctxRef2 = null;
function registerRecolours() {
  if (!ctxRef2) return;
  const list = $themeList.get();
  const names = new Set(list.map((t2) => t2.name));
  for (const [name, theme] of Object.entries($recolours.get())) {
    const wanted = !list.length || names.has(theme.accentOf);
    const seen = registered2.get(name);
    if (seen && (!wanted || seen.theme !== theme)) {
      seen.dispose();
      registered2.delete(name);
    }
    if (wanted && !registered2.has(name)) {
      registered2.set(name, { theme, dispose: ctxRef2.register({ id: `recolour-${name}`, area: sdk.THEMES_AREA, data: theme }) });
    }
  }
  for (const [name, entry] of registered2) {
    if (!$recolours.get()[name]) {
      entry.dispose();
      registered2.delete(name);
    }
  }
}
function saveRecolour(theme) {
  if (!rememberRecolour(theme)) return false;
  registerRecolours();
  request(theme.name);
  return true;
}
function deleteRecolour(name, current) {
  const theme = $recolours.get()[name];
  if (!theme) return;
  if (current === name) request(theme.accentOf);
  forgetRecolour(name);
  registerRecolours();
}
function refreshFromBase(painted, baseName2) {
  if (!painted || painted.accentOf) return;
  const next = {};
  let changed = false;
  for (const [name, theme] of Object.entries($recolours.get())) {
    if (theme.accentOf !== baseName2) continue;
    const fresh = { ...theme };
    for (const key of ["customCSS", "typography", "terminal", "darkTerminal"]) {
      if (painted[key] === void 0) delete fresh[key];
      else fresh[key] = painted[key];
    }
    if (JSON.stringify(fresh) !== JSON.stringify(theme)) {
      next[name] = fresh;
      changed = true;
    }
  }
  if (changed) for (const theme of Object.values(next)) rememberRecolour(theme);
}
function openCreator(url) {
  if (ctxRef2 && ctxRef2.os && typeof ctxRef2.os.openExternal === "function" && /^https:\/\//.test(url)) {
    ctxRef2.os.openExternal(url);
  }
}
function wireCommunity(ctx) {
  ctxRef2 = ctx;
  registerRecolours();
  const unList = $themeList.subscribe(() => {
    registerRecolours();
    lookUp();
  });
  const unRecolours = $recolours.subscribe(() => registerRecolours());
  const unAgent = $agentHalf.subscribe((on) => {
    if (on) lookUp({ force: true });
  });
  ctx.onDispose(unList);
  ctx.onDispose(unRecolours);
  ctx.onDispose(unAgent);
  ctx.onDispose(() => {
    if (sdk.setAccentOverride) sdk.setAccentOverride(null);
    for (const entry of registered2.values()) entry.dispose();
    registered2.clear();
    ctxRef2 = null;
  });
}

// desktop-src/ui/preview.jsx
import { useEffect, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
var STILL_TIME2 = 23.7;
var shared = null;
var stills = /* @__PURE__ */ new WeakMap();
var queue = [];
var pumping = false;
function pump() {
  const until = performance.now() + 12;
  while (queue.length && performance.now() < until) {
    const job = queue.shift();
    if (!job.cancelled) job.run();
  }
  if (queue.length) requestAnimationFrame(pump);
  else pumping = false;
}
function later2(run) {
  const job = { run, cancelled: false };
  queue.push(job);
  if (!pumping) {
    pumping = true;
    requestAnimationFrame(pump);
  }
  return () => {
    job.cancelled = true;
  };
}
function stillKey(canvas, mock) {
  return `${canvas.width}x${canvas.height}${mock ? "m" : ""}`;
}
function keepStill(canvas, record, mock) {
  if (record.scene.engine === "svg") return;
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  copy.getContext("2d").drawImage(canvas, 0, 0);
  const sizes = stills.get(record) || /* @__PURE__ */ new Map();
  sizes.set(stillKey(canvas, mock), copy);
  stills.set(record, sizes);
}
function cachedStill(canvas, record, mock) {
  const sizes = stills.get(record);
  return sizes ? sizes.get(stillKey(canvas, mock)) : null;
}
function sharedRenderer() {
  if (shared && shared.ok) return shared;
  shared = new SceneRenderer(document.createElement("canvas"));
  return shared;
}
function previewScene(scene) {
  const finish = { ...scene.finish || {} };
  const px = finish.pixel || 1;
  if (finish.style === "dither" || finish.style === "pixel") finish.pixel = Math.max(1, Math.round(px * 0.67));
  if (finish.style === "halftone") finish.pixel = Math.max(4, Math.round(px * 0.7));
  if (finish.style === "ascii") finish.pixel = Math.max(7, Math.round(px * 0.62));
  if (finish.style === "scanlines") finish.pixel = Math.max(2, Math.round(px * 0.7));
  return { ...scene, finish };
}
var svgImages = /* @__PURE__ */ new Map();
function svgImage(svg, onReady) {
  if (!svgLooksSafe(svg)) return null;
  let img = svgImages.get(svg);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src = svgDataUrl(svg);
    svgImages.set(svg, img);
  }
  if (!img.complete) img.addEventListener("load", onReady, { once: true });
  return img;
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function paintMock(g, w, h, record) {
  const c = record.theme.colors;
  const glass = record.scene.glass || {};
  const tint = glass.tint ?? 0.6;
  g.globalAlpha = tint;
  g.fillStyle = c.background;
  g.fillRect(0, 0, w, h);
  const focus = glass.focus ?? 0.3;
  const grad = g.createRadialGradient(w * 0.56, h * 0.54, 0, w * 0.56, h * 0.54, Math.max(w, h) * 0.5);
  grad.addColorStop(0, c.background);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.globalAlpha = focus;
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1;
  const u = h / 100;
  const side = w * 0.22;
  g.fillStyle = c.border;
  g.fillRect(side, 0, Math.max(1, u * 0.25), h);
  g.fillStyle = c.mutedForeground;
  for (let i = 0; i < 6; i++) {
    g.globalAlpha = i === 1 ? 1 : 0.7;
    roundRect(g, side * 0.14, u * (14 + i * 9), side * (0.5 + i * 37 % 30 / 100), u * 2.6, u * 1.2);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = c.primary;
  roundRect(g, side * 0.08, u * 21.5, u * 1.1, u * 5.6, u * 0.5);
  g.fill();
  const col = side + (w - side) * 0.12;
  const colW = (w - side) * 0.76;
  g.fillStyle = c.userBubble;
  roundRect(g, col + colW * 0.45, u * 12, colW * 0.55, u * 11, u * 3);
  g.fill();
  g.strokeStyle = c.userBubbleBorder;
  g.lineWidth = Math.max(1, u * 0.25);
  g.stroke();
  g.fillStyle = c.foreground;
  roundRect(g, col + colW * 0.5, u * 16.2, colW * 0.4, u * 2.6, u * 1.2);
  g.fill();
  for (let i = 0; i < 4; i++) {
    g.globalAlpha = 0.92;
    roundRect(g, col, u * (32 + i * 7.5), colW * [0.92, 0.84, 0.95, 0.55][i], u * 2.8, u * 1.3);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = c.primary;
  roundRect(g, col, u * 63, colW * 0.18, u * 2.8, u * 1.3);
  g.fill();
  g.fillStyle = c.card;
  roundRect(g, col, h - u * 20, colW, u * 13, u * 3.5);
  g.fill();
  g.strokeStyle = c.border;
  g.stroke();
  g.fillStyle = c.mutedForeground;
  roundRect(g, col + u * 3, h - u * 15.5, colW * 0.35, u * 2.6, u * 1.2);
  g.fill();
  g.fillStyle = c.primary;
  g.beginPath();
  g.arc(col + colW - u * 6, h - u * 13.5, u * 3, 0, Math.PI * 2);
  g.fill();
}
function draw(canvas, record, time, mock, onSvgReady) {
  const g = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const scene = previewScene(record.scene);
  g.imageSmoothingEnabled = !["dither", "pixel", "halftone", "ascii"].includes(scene.finish.style);
  g.fillStyle = record.theme.colors.background;
  g.fillRect(0, 0, w, h);
  if (scene.engine === "svg" && scene.finish.style === "none") {
    const img = svgImage(scene.svg, onSvgReady);
    if (img && img.complete && img.naturalWidth) {
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      g.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
    }
  } else {
    const r = sharedRenderer();
    if (r.ok) {
      try {
        r.setScene(scene);
        r.resize(w, h, 0.75);
        if (r.draw(time)) g.drawImage(r.canvas, 0, 0, w, h);
      } catch (error) {
        console.warn("[aether] preview failed", error);
      }
    }
  }
  if (mock) paintMock(g, w, h, record);
}
function ScenePreview({ record, animate = false, mock = true, ratio = 0.625, className, style }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return void 0;
    const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0].contentRect.width)));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !width || !record) return void 0;
    const height = Math.round(width * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    let time = STILL_TIME2;
    const repaint = () => draw(canvas, record, time, mock, repaint);
    if (!animate || !record.scene.speed) {
      const still = cachedStill(canvas, record, mock);
      const g = canvas.getContext("2d");
      if (still) {
        g.drawImage(still, 0, 0);
        return void 0;
      }
      g.fillStyle = record.theme.colors.background;
      g.fillRect(0, 0, canvas.width, canvas.height);
      if (mock) paintMock(g, canvas.width, canvas.height, record);
      return later2(() => {
        repaint();
        keepStill(canvas, record, mock);
      });
    }
    repaint();
    let last = 0;
    const loop = makeLoop((now) => {
      const dt = last ? Math.min(0.25, (now - last) / 1e3) : 0;
      last = now;
      time += dt * record.scene.speed;
      repaint();
    }, 24, false);
    return () => loop.dispose();
  }, [record, animate, mock, width, ratio]);
  return /* @__PURE__ */ jsx("canvas", { "aria-hidden": true, className, ref, style: { display: "block", width: "100%", aspectRatio: `${1 / ratio}`, ...style } });
}

// desktop-src/ui/styles.js
import { jsx as jsx2 } from "react/jsx-runtime";
var CSS2 = `
.ae-page { height: 100%; overflow: auto; color: var(--ui-text-primary); }
.ae-wrap { max-width: 1120px; margin: 0 auto; padding: 28px 28px 48px; display: flex; flex-direction: column; gap: 28px; }
.ae-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.ae-title { font-size: 1.5rem; font-weight: 650; letter-spacing: -0.01em; margin: 0; }
.ae-sub { margin: 6px 0 0; color: var(--ui-text-secondary); font-size: 0.875rem; max-width: 60ch; line-height: 1.5; }
.ae-head-side { display: flex; align-items: center; gap: 12px; }
.ae-note { margin: -4px 0 0; font-size: 0.8125rem; line-height: 1.5; color: var(--ui-text-secondary); max-width: 72ch; }
.ae-shot { position: relative; display: block; width: 100%; aspect-ratio: 1.6; overflow: hidden; background: var(--ui-bg-quaternary); }
.ae-shot > img { display: block; width: 100%; height: 100%; object-fit: cover; }
.ae-shot-mark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-size: 2.25rem; font-weight: 600; color: var(--ui-text-quaternary); }
.ae-shot-accent { position: absolute; left: 8px; bottom: 8px; display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px 3px 4px;
  border-radius: 99px; font-size: 0.6875rem; font-weight: 600; color: var(--ui-text-primary);
  background: color-mix(in srgb, var(--ui-bg-chrome) 86%, transparent); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-shot-dot { width: 14px; height: 14px; border-radius: 99px; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.35); }
.ae-card-by { font-size: 0.75rem; color: var(--ui-text-tertiary); }
.ae-pop-settings { align-self: flex-start; }
.ae-rc-title { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ae-rc-exp { font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; line-height: 1;
  padding: 4px 8px; border-radius: 99px; color: var(--ui-text-secondary); background: var(--ui-bg-quaternary);
  box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-rc { display: flex; flex-direction: column; gap: 16px; width: min(440px, 84vw); text-align: left; }
.ae-rc-swatches { display: flex; flex-wrap: wrap; gap: 10px; }
.ae-rc-sw { width: 32px; height: 32px; border-radius: 99px; border: 0; cursor: pointer; padding: 0;
  box-shadow: inset 0 0 0 1px rgb(127 127 127 / 0.45); transition: transform 120ms ease; }
.ae-rc-sw:hover { transform: scale(1.08); }
.ae-rc-sw[data-on] { box-shadow: 0 0 0 2px var(--ui-bg-elevated), 0 0 0 4px var(--ui-text-primary); }
.ae-rc-sw:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 3px; }
.ae-rc-custom { display: flex; flex-direction: column; gap: 6px; }
.ae-rc-sample { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 12px;
  background: var(--ui-bg-quaternary); font-size: 0.8125rem; }
.ae-rc-btn { padding: 5px 12px; border-radius: 8px; font-weight: 600; background: var(--ui-accent); color: var(--dt-midground-foreground, #fff); }
.ae-rc-link { color: var(--ui-accent); text-decoration: underline; text-underline-offset: 3px; }
.ae-status { display: inline-flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--ui-text-tertiary); }
.ae-dot { width: 7px; height: 7px; border-radius: 99px; background: var(--ui-text-quaternary); }
.ae-dot[data-on] { background: var(--ui-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-accent) 22%, transparent); }
.ae-ask { display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 14px;
  background: var(--ui-bg-elevated); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-ask-row { display: flex; gap: 10px; align-items: stretch; }
.ae-ask-row > textarea { flex: 1; min-height: 44px; resize: none; }
.ae-ideas { display: flex; flex-wrap: wrap; gap: 6px; }
.ae-idea { font-size: 0.75rem; padding: 4px 10px; border-radius: 99px; cursor: pointer; border: 0;
  background: var(--ui-bg-quaternary); color: var(--ui-text-secondary); }
.ae-idea:hover { color: var(--ui-text-primary); }
.ae-section { display: flex; flex-direction: column; gap: 12px; }
.ae-section-head { display: flex; align-items: baseline; justify-content: space-between; }
.ae-h2 { margin: 0; font-size: 0.8125rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ui-text-tertiary); }
.ae-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.ae-card { position: relative; display: flex; flex-direction: column; text-align: left; padding: 0; cursor: pointer;
  border: 0; border-radius: 14px; overflow: hidden; background: var(--ui-bg-elevated); color: inherit;
  box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); transition: transform 160ms ease, box-shadow 160ms ease; }
.ae-card:hover { transform: translateY(-2px); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary), 0 10px 28px -14px rgb(0 0 0 / 0.5); }
.ae-card:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-card[data-active] { box-shadow: inset 0 0 0 2px var(--ui-accent); }
.ae-card-body { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; }
.ae-card-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 600; font-size: 0.875rem; }
.ae-card-desc { font-size: 0.75rem; line-height: 1.4; color: var(--ui-text-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ae-tags { display: flex; gap: 4px; margin-top: 4px; flex-wrap: wrap; }
.ae-tag { font-size: 0.6875rem; padding: 1px 7px; border-radius: 99px; background: var(--ui-bg-quaternary); color: var(--ui-text-tertiary); }
.ae-on { font-size: 0.6875rem; font-weight: 600; padding: 1px 8px; border-radius: 99px; background: var(--ui-accent); color: var(--dt-midground-foreground, #fff); }
.ae-cardwrap { position: relative; display: flex; flex-direction: column; }
.ae-cardwrap > .ae-card { flex: 1; }
.ae-card-actions { position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; opacity: 0; transition: opacity 120ms ease; }
.ae-cardwrap:hover .ae-card-actions, .ae-cardwrap:focus-within .ae-card-actions { opacity: 1; }
.ae-act { width: 26px; height: 26px; border-radius: 8px; border: 0; cursor: pointer; display: inline-flex; align-items: center;
  justify-content: center; background: color-mix(in srgb, var(--ui-bg-chrome) 82%, transparent); color: var(--ui-text-secondary);
  box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-act:hover { color: var(--ui-text-primary); }
.ae-empty { font-size: 0.8125rem; color: var(--ui-text-tertiary); padding: 6px 0; }
.ae-foot { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; font-size: 0.75rem; color: var(--ui-text-tertiary); }
.ae-settings { display: flex; flex-direction: column; gap: 4px; }
.ae-sect { display: flex; flex-direction: column; gap: 4px; padding: 16px 0 8px; border-top: 1px solid var(--ui-stroke-tertiary); }
.ae-sect-title { margin: 0 0 2px; font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ui-text-tertiary); }
.ae-pick { display: flex; flex-direction: column; gap: 10px; padding: 8px 0 12px; }
.ae-pick-title { font-size: 0.875rem; font-weight: 500; color: var(--ui-text-primary); }
.ae-pick-desc { margin-top: 2px; font-size: 0.75rem; line-height: 1.45; color: var(--ui-text-secondary); max-width: 72ch; }
.ae-choices { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; max-width: 540px; }
.ae-choice { display: flex; flex-direction: column; gap: 7px; padding: 6px 6px 8px; border-radius: 10px; border: 1px solid var(--ui-stroke-tertiary);
  background: var(--ui-bg-quinary, transparent); color: var(--ui-text-secondary); font: inherit; font-size: 0.8125rem; text-align: start; cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s; }
.ae-choice:hover { background: var(--chrome-action-hover, var(--ui-bg-quaternary)); }
.ae-choice[aria-checked="true"] { border-color: var(--ui-accent); color: var(--ui-text-primary); font-weight: 500;
  background: color-mix(in srgb, var(--ui-accent) 6%, transparent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-accent) 20%, transparent); }
.ae-choice:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-pic { position: relative; display: block; aspect-ratio: 16 / 10; border-radius: 7px; overflow: hidden; direction: ltr;
  background: linear-gradient(165deg, color-mix(in srgb, var(--ui-accent) 55%, #0a0f1f) 0%, #0a0f1f 80%); }
.ae-pic > span { position: absolute; }
.ae-pic-glow { width: 70%; aspect-ratio: 1; left: 30%; top: -25%; border-radius: 50%; opacity: 0.85;
  background: radial-gradient(circle, color-mix(in srgb, var(--ui-accent) 75%, white) 0%, transparent 65%);
  animation: ae-pic-drift 6s ease-in-out infinite alternate; }
.ae-pic-flakes { inset: 0; display: none; }
.ae-pic-flakes i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #fff; opacity: 0.85; animation: ae-pic-fall 3.2s linear infinite; }
.ae-pic-flakes i:nth-child(1) { left: 8%; top: 18%; animation-delay: -0.4s; }
.ae-pic-flakes i:nth-child(2) { left: 22%; top: 62%; animation-delay: -1.9s; }
.ae-pic-flakes i:nth-child(3) { left: 36%; top: 35%; animation-delay: -1.1s; }
.ae-pic-flakes i:nth-child(4) { left: 50%; top: 80%; animation-delay: -2.6s; }
.ae-pic-flakes i:nth-child(5) { left: 63%; top: 12%; animation-delay: -0.2s; }
.ae-pic-flakes i:nth-child(6) { left: 77%; top: 50%; animation-delay: -1.5s; }
.ae-pic-flakes i:nth-child(n+7) { display: none; }
.ae-pic-flakes i:nth-child(7) { left: 88%; top: 28%; animation-delay: -2.2s; }
.ae-pic-flakes i:nth-child(8) { left: 15%; top: 44%; animation-delay: -2.9s; }
.ae-pic-flakes i:nth-child(9) { left: 57%; top: 66%; animation-delay: -0.9s; }
.ae-pic-flakes i:nth-child(10) { left: 94%; top: 8%; animation-delay: -1.3s; }
.ae-pic-veil { inset: 0; background: var(--ui-bg-chrome, #000); opacity: 0.38; }
.ae-pic-lines { left: 10%; bottom: 14%; width: 55%; display: flex; flex-direction: column; gap: 4px; }
.ae-pic-lines i { display: block; height: 4px; border-radius: 2px; background: var(--ui-text-primary); opacity: 0.55; }
.ae-pic-lines i + i { width: 65%; opacity: 0.35; }
.ae-pic-ring { left: 62%; top: 40%; width: 34%; aspect-ratio: 1; border-radius: 50%; display: none; opacity: 0;
  border: 2px solid color-mix(in srgb, var(--ui-accent) 70%, white); animation: ae-pic-pulse 2.4s ease-out infinite; }
@keyframes ae-pic-drift { from { transform: translate(-18%, 4%); } to { transform: translate(14%, 14%); } }
@keyframes ae-pic-fall { from { top: -6%; } to { top: 104%; } }
@keyframes ae-pic-pulse { from { transform: translate(-50%, -50%) scale(0.3); opacity: 0.9; } to { transform: translate(-50%, -50%) scale(1.6); opacity: 0; } }
.ae-pic[data-kind="motion"] .ae-pic-flakes, .ae-pic[data-kind="quality"] .ae-pic-flakes,
.ae-pic[data-kind="living"]:not([data-pick="off"]) .ae-pic-flakes { display: block; }
.ae-pic[data-pick="full"] .ae-pic-glow { animation-duration: 2.6s; }
.ae-pic[data-pick="calm"][data-kind="motion"] .ae-pic-glow { animation-duration: 10s; }
.ae-pic[data-pick="calm"][data-kind="motion"] .ae-pic-flakes i, .ae-pic[data-pick="ambient"] .ae-pic-flakes i { animation-duration: 7s; }
.ae-pic[data-pick="still"] *, .ae-pic[data-kind="living"][data-pick="off"] * { animation: none; }
.ae-pic[data-kind="strength"][data-pick="calm"] .ae-pic-veil { opacity: 0.7; }
.ae-pic[data-kind="strength"][data-pick="balanced"] .ae-pic-veil { opacity: 0.42; }
.ae-pic[data-kind="strength"][data-pick="vivid"] .ae-pic-veil { opacity: 0.12; }
.ae-pic[data-pick="reactive"] .ae-pic-ring { display: block; }
.ae-pic[data-pick="battery"] .ae-pic-glow { filter: blur(2px); }
.ae-pic[data-pick="battery"] .ae-pic-glow, .ae-pic[data-pick="battery"] .ae-pic-flakes i { animation-timing-function: steps(5); }
.ae-pic[data-pick="battery"] .ae-pic-flakes i:nth-child(n+4) { display: none; }
.ae-pic[data-kind="quality"][data-pick="high"] .ae-pic-flakes i:nth-child(n+7) { display: block; }
@media (prefers-reduced-motion: reduce) { .ae-pic * { animation: none !important; } }
.ae-inline { display: flex; flex-direction: column; gap: 10px; max-width: 560px; margin: 6px 0; padding: 12px; border-radius: 14px;
  background: var(--ui-widget-surface-background, var(--ui-bg-elevated)); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-inline-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ae-inline canvas { border-radius: 10px; }
.ae-chip { display: inline-flex; align-items: center; gap: 6px; height: 100%; padding: 0 6px; border: 0; background: transparent;
  color: var(--ui-text-tertiary); font-size: 0.6875rem; cursor: pointer; }
.ae-chip:hover { color: var(--ui-text-primary); }
.ae-pop { display: flex; flex-direction: column; gap: 10px; width: 260px; padding: 4px; }
.ae-pop-title { font-weight: 600; font-size: 0.8125rem; }
.ae-ed-dialog { width: min(860px, 94vw); }
.ae-ed { display: grid; grid-template-columns: minmax(0, 296px) minmax(0, 1fr); gap: 22px; text-align: left; }
.ae-ed-side { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.ae-ed-side canvas { border-radius: 10px; box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-ed-notes { display: flex; flex-direction: column; gap: 3px; min-height: 1.2em; }
.ae-ed-note { font-size: 0.71875rem; line-height: 1.45; color: var(--ui-text-secondary); padding-inline-start: 8px;
  box-shadow: inset 2px 0 0 color-mix(in srgb, var(--ui-accent) 70%, transparent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ae-ed-note[data-tone="ok"], .ae-ed-note[data-tone="quiet"] { box-shadow: none; padding: 0; color: var(--ui-text-tertiary); white-space: normal; }
.ae-ed-note[data-tone="error"] { color: var(--ui-text-primary); box-shadow: inset 2px 0 0 var(--destructive, #cf222e); white-space: normal; }
.ae-ed-fields { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ae-ed-name { display: flex; flex-direction: column; gap: 6px; }
.ae-ed-legend { font-size: 0.6875rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ui-text-tertiary); padding: 0; margin-bottom: 2px; }
.ae-act:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-rc-any { display: inline-flex; align-items: center; gap: 8px; padding: 3px 10px 3px 3px; border-radius: 8px; font: inherit; cursor: pointer;
  color: var(--ui-text-primary); background: transparent; border: 1px solid var(--ui-stroke-secondary); }
.ae-rc-any:hover, .ae-rc-any[data-state="open"] { background: var(--ui-bg-quaternary); }
.ae-rc-any:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-rc-any-sw { width: 26px; height: 26px; border-radius: 6px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); }
.ae-rc-any-hex { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; }
.ae-fin-range:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-fin-range { width: 100%; accent-color: var(--ui-accent); }
.ae-glass-slider { display: flex; align-items: center; gap: 10px; width: min(15rem, 42vw); }
.ae-select { font: inherit; font-size: 0.8125rem; padding: 6px 10px; border-radius: 8px; cursor: pointer; min-width: 9.5rem;
  color: var(--ui-text-primary); background: var(--ui-bg-secondary, transparent); border: 1px solid var(--ui-stroke-secondary); }
.ae-select:hover { background: var(--ui-bg-quaternary); }
.ae-select option { color: var(--ui-text-primary); background: var(--ui-bg-elevated, var(--ui-bg-chrome, Canvas)); }
.ae-select-trigger { min-width: 9.5rem; }
.ae-select:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-pop-sched { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--ui-text-secondary); }
.ae-pop-sched > span { flex: 1; }
.ae-sched { display: flex; flex-direction: column; gap: 4px; }
.ae-sched-body { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 8px; padding: 14px; border-radius: 14px;
  background: var(--ui-widget-surface-background, var(--ui-bg-elevated)); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-tl { position: relative; direction: ltr; height: 34px; border-radius: 10px; background: var(--ui-bg-quaternary); margin-bottom: 14px; }
.ae-tl-part { position: absolute; top: 0; bottom: 0; box-shadow: inset -1px 0 0 rgba(0,0,0,0.25); }
.ae-tl-part:first-child { border-radius: 10px 0 0 10px; }
.ae-tl-now { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 2px; background: var(--ui-text-primary);
  box-shadow: 0 0 0 2px var(--ui-bg-elevated, rgba(0,0,0,0.4)); }
.ae-tl-hours { position: absolute; left: 0; right: 0; top: 38px; display: flex; justify-content: space-between;
  font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.625rem; color: var(--ui-text-tertiary); }
.ae-sched-status { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  font-size: 0.8125rem; color: var(--ui-text-secondary); }
.ae-sched-slot { display: grid; grid-template-columns: 14px 5.5rem 7rem minmax(0, 1fr); align-items: center; gap: 10px; }
.ae-tpick { display: contents; }
.ae-tcurrent { display: flex; align-items: center; gap: 10px; min-width: 0; width: 100%; padding: 4px 10px 4px 4px; border-radius: 9px; border: 1px solid var(--ui-stroke-tertiary);
  background: var(--ui-bg-quinary, transparent); color: var(--ui-text-primary); font: inherit; font-size: 0.8125rem; text-align: start; cursor: pointer; }
.ae-tcurrent:hover { background: var(--chrome-action-hover, var(--ui-bg-quaternary)); }
.ae-tcurrent:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-tmini { width: 48px; flex: none; }
.ae-tmini > .ae-tthumb { width: 100%; border-radius: 5px; }
.ae-tcurrent > .ae-tname { flex: 1; min-width: 0; }
.ae-tgrid { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; max-height: 300px; overflow-y: auto; padding: 4px; overscroll-behavior: contain; outline: none; }
.ae-tcard { min-width: 0; }
.ae-tthumb { position: relative; display: block; aspect-ratio: 16 / 10; border-radius: 6px; overflow: hidden; background: var(--ui-bg-quaternary);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 12%, transparent); }
.ae-tthumb > i { position: absolute; left: 12%; height: 7%; border-radius: 99px; opacity: 0.8; }
.ae-tthumb > i:nth-child(1) { top: 24%; width: 58%; }
.ae-tthumb > i:nth-child(2) { top: 40%; width: 42%; }
.ae-tthumb > i:nth-child(3) { top: 62%; width: 22%; opacity: 1; }
.ae-tthumb[data-keep] { background: repeating-linear-gradient(135deg, var(--ui-bg-quaternary) 0 6px, transparent 6px 12px); }
.ae-tname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ae-sched-swatch { width: 14px; height: 14px; border-radius: 4px; box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-sched-name { font-size: 0.8125rem; color: var(--ui-text-primary); }
.ae-time { display: inline-flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; font-variant-numeric: tabular-nums; cursor: pointer; }
.ae-wheel-pop { width: auto; padding: 8px; }
.ae-wheels { position: relative; display: flex; align-items: center; gap: 2px; }
.ae-wheels::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 30px; margin-top: -15px; border-radius: 8px; background: var(--ui-bg-quaternary); pointer-events: none; }
.ae-wheel { position: relative; width: 2.75rem; height: 150px; overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none; overscroll-behavior: contain; outline: none; border-radius: 8px;
  -webkit-mask-image: linear-gradient(transparent, #000 34%, #000 66%, transparent); mask-image: linear-gradient(transparent, #000 34%, #000 66%, transparent); }
.ae-wheel::-webkit-scrollbar { display: none; }
.ae-wheel:focus-visible { background: color-mix(in srgb, var(--ui-accent) 14%, transparent); }
.ae-wheel-item { display: block; width: 100%; height: 30px; padding: 0; scroll-snap-align: center; border: 0; background: none; font: inherit; font-size: 0.9375rem;
  font-variant-numeric: tabular-nums; color: var(--ui-text-tertiary); cursor: pointer; }
.ae-wheel-item:hover { color: var(--ui-text-secondary); }
.ae-wheel-item[data-on] { color: var(--ui-text-primary); font-weight: 600; }
.ae-wheel-sep { position: relative; color: var(--ui-text-secondary); font-weight: 600; }
.ae-wheel-period { position: relative; display: flex; flex-direction: column; gap: 4px; margin-inline-start: 6px; }
.ae-wheel-period > button { padding: 4px 9px; border-radius: 6px; border: 1px solid var(--ui-stroke-tertiary); background: none; color: var(--ui-text-secondary);
  font: inherit; font-size: 0.75rem; cursor: pointer; }
.ae-wheel-period > button[aria-pressed='true'] { border-color: transparent; background: var(--ui-accent); color: var(--ui-accent-foreground, #fff); }
@media (max-width: 560px) { .ae-sched-slot { grid-template-columns: 14px 1fr 6.5rem; } .ae-tcurrent { grid-column: 2 / -1; } }
.ae-fin-val { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; color: var(--ui-text-tertiary); min-width: 3.2em; text-align: right; }
@media (max-width: 720px) { .ae-ed { grid-template-columns: minmax(0, 1fr); } }
.ae-ed-sec { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ae-ed-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 22px; }
.ae-ed-head > .ae-ed-legend { margin: 0; }
.ae-ed-hint { font-size: 0.71875rem; line-height: 1.4; color: var(--ui-text-tertiary); }
.ae-ed-switches { display: flex; flex-direction: column; border-radius: 9px; border: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
.ae-ed-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 11px; font-size: 0.8125rem; color: var(--ui-text-primary); cursor: pointer; }
.ae-ed-switch + .ae-ed-switch { border-top: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.ae-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.ae-tile { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 0; border: 0; background: none; font: inherit; text-align: start; color: var(--ui-text-secondary); cursor: pointer; }
.ae-tile-sw { display: block; height: 40px; border-radius: 8px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); transition: transform 120ms ease, box-shadow 120ms ease; }
.ae-tile:hover .ae-tile-sw { box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 45%, transparent); }
.ae-tile[data-state="open"] .ae-tile-sw { box-shadow: 0 0 0 2px var(--ui-accent); }
.ae-tile:active .ae-tile-sw { transform: scale(0.97); }
.ae-tile-label { font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ae-tile:hover .ae-tile-label, .ae-tile[data-state="open"] .ae-tile-label { color: var(--ui-text-primary); }
.ae-strip-row { display: flex; gap: 6px; }
.ae-strip { flex: 1; display: flex; gap: 2px; height: 40px; min-width: 0; border-radius: 8px; overflow: hidden; }
.ae-strip-seg { flex: 1; min-width: 0; padding: 0; border: 0; background: none; cursor: pointer; }
.ae-strip-seg > span { display: block; height: 100%; transition: box-shadow 120ms ease; }
.ae-strip-seg:hover > span { box-shadow: inset 0 0 0 1px color-mix(in srgb, #fff 50%, transparent); }
.ae-strip-seg:focus-visible { outline: none; }
.ae-strip-seg:focus-visible > span, .ae-strip-seg[data-state="open"] > span { box-shadow: inset 0 0 0 2px var(--ui-accent); }
.ae-strip-add { width: 40px; flex: none; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px;
  border: 1px dashed var(--ui-stroke-secondary); background: transparent; color: var(--ui-text-tertiary); cursor: pointer; }
.ae-strip-add:hover { color: var(--ui-text-primary); border-color: currentColor; }
.ae-tile:focus-visible, .ae-strip-add:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; border-radius: 8px; }
.ae-ed-finish { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ae-ed-finish .ae-ed-style { width: 8.5rem; min-width: 0; flex: none; }
.ae-ed-finish .ae-ed-pattern { width: 7rem; min-width: 0; flex: none; }
.ae-ed-size { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--ui-text-secondary); }
.ae-ed-size .ae-fin-range { flex: 1; min-width: 40px; }
.ae-cp-pop { width: 15.5rem; padding: 10px; }
.ae-cp { display: flex; flex-direction: column; gap: 10px; }
.ae-cp-head { display: flex; align-items: center; justify-content: space-between; min-height: 22px; font-size: 0.75rem; font-weight: 600; color: var(--ui-text-primary); }
.ae-cp-x { width: 22px; height: 22px; border: 0; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  background: transparent; color: var(--ui-text-tertiary); }
.ae-cp-x:hover { color: var(--ui-text-primary); background: var(--ui-bg-quaternary); }
.ae-cp-sv { position: relative; height: 150px; border-radius: 6px; cursor: crosshair; touch-action: none;
  background-image: linear-gradient(to top, #000, rgba(0, 0, 0, 0)), linear-gradient(to right, #fff, rgba(255, 255, 255, 0)); }
.ae-cp-dot { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid #fff; pointer-events: none;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.4); }
.ae-cp-hue { -webkit-appearance: none; appearance: none; width: 100%; height: 12px; margin: 0; border-radius: 99px; cursor: pointer;
  background: linear-gradient(to right, #f00, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00); }
.ae-cp-hue::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: transparent; border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.4); }
.ae-cp-sv:focus-visible, .ae-cp-hue:focus-visible, .ae-cp-x:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-cp-row { display: flex; align-items: center; gap: 8px; }
.ae-cp-now { width: 28px; height: 28px; flex: none; border-radius: 6px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); }
.ae-cp-hex { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; }
.ae-ed-reset { margin-inline-end: auto; }
.ae-ed-foot { margin-inline: calc(-1 * var(--dialog-body-padding, 1rem)); padding-inline: var(--dialog-body-padding, 1rem); background-color: var(--ui-chat-bubble-background) !important; border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
/* Desktop's redesigned shell: the gallery takes its page type (the display face for the title, the mono
   caption for section labels) and its squarer corners, from the redesign's own tokens. */
:root[data-shell='portal'] .ae-title { font-family: var(--portal-font-display); font-size: var(--portal-type-display-xl-size);
  font-weight: 300; line-height: 1.1; letter-spacing: var(--portal-tracking-display); }
:root[data-shell='portal'] .ae-h2 { font-family: var(--portal-font-mono); font-size: var(--portal-type-micro-size); font-weight: 400;
  letter-spacing: var(--portal-tracking-caption); }
:root[data-shell='portal'] .ae-card { border-radius: var(--portal-radius-tile, 12px); }
:root[data-shell='portal'] .ae-ask { border-radius: var(--portal-radius-panel, 9px); }
:root:lang(ar) .ae-h2, :root:lang(ar) .ae-ed-legend, :root:lang(ar) .ae-rc-exp { font-family: inherit; letter-spacing: 0; }
@keyframes ae-breathe { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.ae-chip .ae-dot[data-on] { animation: ae-breathe 3.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ae-card, .ae-card-actions, .ae-rc-sw { transition: none; } .ae-chip .ae-dot[data-on] { animation: none; } }
`;
function Styles() {
  return /* @__PURE__ */ jsx2("style", { children: CSS2 });
}

// desktop-src/ui/card.jsx
import { jsx as jsx3, jsxs } from "react/jsx-runtime";
function ThemeCardDirective({ attrs }) {
  const tr = useT();
  const catalog = sdk.useValue($catalog);
  const current = sdk.useValue($themeName);
  const slug = attrs && typeof attrs.name === "string" ? attrs.name.trim() : "";
  const record = slug ? catalog[slug] : null;
  if (!record) return null;
  const on = slugIn(catalog, current) === record.slug;
  return /* @__PURE__ */ jsxs("div", { className: "ae-inline", children: [
    /* @__PURE__ */ jsx3(Styles, {}),
    /* @__PURE__ */ jsx3(ScenePreview, { animate: on, record }),
    /* @__PURE__ */ jsxs("div", { className: "ae-inline-row", children: [
      /* @__PURE__ */ jsx3("strong", { style: { fontSize: "0.875rem" }, children: record.label }),
      /* @__PURE__ */ jsx3("span", { style: { fontSize: "0.75rem", color: "var(--ui-text-tertiary)" }, children: describe(record, tr) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "ae-inline-row", children: [
      on ? /* @__PURE__ */ jsx3(sdk.Button, { onClick: () => undo(record.slug), size: "sm", variant: "secondary", children: tr("common.undo") }) : /* @__PURE__ */ jsx3(sdk.Button, { onClick: () => applyRecord(record, { origin: "user" }), size: "sm", children: tr("common.apply") }),
      /* @__PURE__ */ jsx3(sdk.Button, { onClick: () => sdk.host.navigate("/aether"), size: "sm", variant: "ghost", children: tr("common.gallery") }),
      on ? /* @__PURE__ */ jsx3("span", { style: { fontSize: "0.75rem", color: "var(--ui-text-tertiary)" }, children: tr("common.onNow") }) : null
    ] })
  ] });
}

// desktop-src/ui/chip.jsx
import { useState as useState4 } from "react";

// desktop-src/ui/schedule.jsx
import { useEffect as useEffect3, useLayoutEffect, useMemo, useRef as useRef3, useState as useState3 } from "react";

// desktop-src/ui/controls.jsx
import { useEffect as useEffect2, useRef as useRef2, useState as useState2 } from "react";
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
var HEX = /^#[0-9a-f]{6}$/;
var SHORT = /^#[0-9a-f]{3}$/;
function asHex(text) {
  const raw = String(text || "").trim().toLowerCase();
  const hex = raw.startsWith("#") ? raw : `#${raw}`;
  if (HEX.test(hex)) return hex;
  if (SHORT.test(hex)) return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  return null;
}
function toHsv(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16 & 255) / 255;
  const g = (n >> 8 & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}
function toHex({ h, s, v }) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return `#${[f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")}`;
}
var clamp = (x) => Math.min(1, Math.max(0, x));
function Panel({ label, onChange, onRemove, removeLabel, value }) {
  const tr = useT();
  const [hsv, setHsv] = useState2(() => toHsv(value));
  const [text, setText] = useState2(value);
  const area = useRef2(null);
  useEffect2(() => {
    if (toHex(hsv) !== value) setHsv(toHsv(value));
    setText(value);
  }, [value]);
  const pick = (next) => {
    setHsv(next);
    onChange(toHex(next));
  };
  const drag = (event) => {
    const box = area.current.getBoundingClientRect();
    pick({ ...hsv, s: clamp((event.clientX - box.left) / box.width), v: 1 - clamp((event.clientY - box.top) / box.height) });
  };
  const nudge = (event) => {
    const step = event.shiftKey ? 0.1 : 0.02;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    pick({ ...hsv, s: clamp(hsv.s + move[0]), v: clamp(hsv.v + move[1]) });
  };
  return /* @__PURE__ */ jsxs2("div", { className: "ae-cp", children: [
    /* @__PURE__ */ jsxs2("div", { className: "ae-cp-head", children: [
      /* @__PURE__ */ jsx4("span", { children: label }),
      onRemove ? /* @__PURE__ */ jsx4("button", { "aria-label": removeLabel, className: "ae-cp-x", onClick: onRemove, title: removeLabel, type: "button", children: /* @__PURE__ */ jsx4(sdk.Codicon, { name: "trash" }) }) : null
    ] }),
    /* @__PURE__ */ jsx4(
      "div",
      {
        "aria-label": tr("editor.pick", { label }),
        className: "ae-cp-sv",
        onKeyDown: nudge,
        onPointerDown: (event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag(event);
        },
        onPointerMove: (event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event);
        },
        ref: area,
        role: "application",
        style: { backgroundColor: `hsl(${hsv.h} 100% 50%)` },
        tabIndex: 0,
        children: /* @__PURE__ */ jsx4("span", { className: "ae-cp-dot", style: { left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: value } })
      }
    ),
    /* @__PURE__ */ jsx4(
      "input",
      {
        "aria-label": tr("editor.hue", { label }),
        className: "ae-cp-hue",
        max: 359,
        min: 0,
        onChange: (event) => pick({ ...hsv, h: Number(event.target.value) }),
        type: "range",
        value: Math.round(hsv.h)
      }
    ),
    /* @__PURE__ */ jsxs2("div", { className: "ae-cp-row", children: [
      /* @__PURE__ */ jsx4("span", { className: "ae-cp-now", style: { backgroundColor: value } }),
      /* @__PURE__ */ jsx4(
        sdk.Input,
        {
          "aria-label": tr("editor.hex", { label }),
          className: "ae-cp-hex",
          onBlur: () => setText(value),
          onChange: (event) => {
            setText(event.target.value);
            const hex = asHex(event.target.value);
            if (hex) onChange(hex);
          },
          onFocus: (event) => event.target.select(),
          spellCheck: false,
          value: text
        }
      )
    ] })
  ] });
}
function ColourButton({ children, className, label, onChange, onRemove, removeLabel, value }) {
  const tr = useT();
  return /* @__PURE__ */ jsxs2(sdk.Popover, { children: [
    /* @__PURE__ */ jsx4(sdk.PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsx4("button", { "aria-label": tr("editor.pick", { label }), className, title: `${label} ${value}`, type: "button", children }) }),
    /* @__PURE__ */ jsx4(
      sdk.PopoverContent,
      {
        align: "start",
        className: "ae-cp-pop",
        onOpenAutoFocus: (event) => {
          event.preventDefault();
          const hex = event.target && event.target.querySelector && event.target.querySelector(".ae-cp-hex");
          if (hex) hex.focus();
        },
        side: "bottom",
        children: /* @__PURE__ */ jsx4(Panel, { label, onChange, onRemove, removeLabel, value })
      }
    )
  ] });
}
function ColourTile({ label, onChange, value }) {
  return /* @__PURE__ */ jsxs2(ColourButton, { className: "ae-tile", label, onChange, value, children: [
    /* @__PURE__ */ jsx4("span", { className: "ae-tile-sw", style: { backgroundColor: value } }),
    /* @__PURE__ */ jsx4("span", { className: "ae-tile-label", children: label })
  ] });
}
function Picker({ label, value, options, onChange, className = "" }) {
  if (sdk.Select && sdk.SelectTrigger && sdk.SelectContent && sdk.SelectItem && sdk.SelectValue) {
    return /* @__PURE__ */ jsxs2(sdk.Select, { onValueChange: onChange, value: value || "__none", children: [
      /* @__PURE__ */ jsx4(sdk.SelectTrigger, { "aria-label": label, className: `ae-select-trigger ${className}`, children: /* @__PURE__ */ jsx4(sdk.SelectValue, {}) }),
      /* @__PURE__ */ jsx4(sdk.SelectContent, { children: options.map((o) => /* @__PURE__ */ jsx4(sdk.SelectItem, { value: o.value || "__none", children: o.label }, o.value || "__none")) })
    ] });
  }
  return /* @__PURE__ */ jsx4("select", { "aria-label": label, className: `ae-select ${className}`, onChange: (event) => onChange(event.target.value), value: value || "__none", children: options.map((o) => /* @__PURE__ */ jsx4("option", { value: o.value || "__none", children: o.label }, o.value || "__none")) });
}

// desktop-src/ui/schedule.jsx
import { jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
var countChoices = (tr) => [
  { id: "2", label: tr("schedule.two") },
  { id: "3", label: tr("schedule.three") }
];
var partName = (tr, name) => tr(`parts.${String(name).toLowerCase()}`);
var THREE = ["07:00", "17:00", "22:00"];
function zones() {
  try {
    return typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  } catch {
    return [];
  }
}
function systemZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}
function themeLabel(name, list, tr) {
  if (!name) return tr("schedule.keep");
  const hit = list.find((t2) => t2.name === name);
  return hit ? hit.label || hit.name : name;
}
function swatch(name, list, catalog) {
  const record = catalog[name];
  if (record && record.scene && Array.isArray(record.scene.colors)) {
    const c = record.scene.colors;
    return `linear-gradient(90deg, ${c[Math.min(1, c.length - 1)]}, ${c[Math.min(3, c.length - 1)]})`;
  }
  const hit = list.find((t2) => t2.name === name);
  const colors = hit && hit.colors;
  if (colors && colors.background) return `linear-gradient(90deg, ${colors.background}, ${colors.primary || colors.background})`;
  return "var(--ui-bg-quaternary)";
}
function ThemeThumb({ name, list, catalog }) {
  const record = name ? catalog[name] : null;
  if (record) return /* @__PURE__ */ jsx5(ScenePreview, { className: "ae-tthumb", record });
  const hit = name ? list.find((t2) => t2.name === name) : null;
  const colors = hit && hit.colors || {};
  if (!name) return /* @__PURE__ */ jsx5("span", { className: "ae-tthumb", "data-keep": "" });
  return /* @__PURE__ */ jsxs3("span", { className: "ae-tthumb", style: { background: colors.background || swatch(name, list, catalog) }, children: [
    /* @__PURE__ */ jsx5("i", { style: { background: colors.foreground || "currentColor" } }),
    /* @__PURE__ */ jsx5("i", { style: { background: colors.foreground || "currentColor" } }),
    /* @__PURE__ */ jsx5("i", { style: { background: colors.primary || "currentColor" } })
  ] });
}
function ThemeGrid({ label, value, onChange, list, catalog }) {
  const tr = useT();
  const [open, setOpen] = useState3(false);
  const trigger = useRef3(null);
  const choices2 = [...list.filter((t2) => catalog[t2.name]), { name: "", label: tr("schedule.keep") }, ...list.filter((t2) => !catalog[t2.name])];
  const onBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };
  const onKeyDown = (event) => {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    if (trigger.current) trigger.current.focus();
  };
  return /* @__PURE__ */ jsxs3("div", { className: "ae-tpick", onBlur, onKeyDown, children: [
    /* @__PURE__ */ jsxs3("button", { "aria-expanded": open, "aria-label": label, className: "ae-tcurrent", onClick: () => setOpen(!open), ref: trigger, type: "button", children: [
      /* @__PURE__ */ jsx5("span", { className: "ae-tmini", children: /* @__PURE__ */ jsx5(ThemeThumb, { catalog, list, name: value }) }),
      /* @__PURE__ */ jsx5("span", { className: "ae-tname", children: themeLabel(value, list, tr) }),
      /* @__PURE__ */ jsx5(sdk.Codicon, { name: open ? "chevron-up" : "chevron-down" })
    ] }),
    open ? /* @__PURE__ */ jsx5("div", { "aria-label": label, className: "ae-tgrid", role: "radiogroup", tabIndex: -1, children: choices2.map((t2) => /* @__PURE__ */ jsxs3(
      "button",
      {
        "aria-checked": (value || "") === t2.name,
        className: "ae-choice ae-tcard",
        onClick: () => {
          onChange(t2.name);
          setOpen(false);
        },
        role: "radio",
        type: "button",
        children: [
          /* @__PURE__ */ jsx5(ThemeThumb, { catalog, list, name: t2.name }),
          /* @__PURE__ */ jsx5("span", { className: "ae-tname", children: t2.label || t2.name })
        ]
      },
      t2.name || "__none"
    )) }) : null
  ] });
}
var ROW = 30;
function twelveHour() {
  try {
    const cycle = new Intl.DateTimeFormat(void 0, { hour: "numeric" }).resolvedOptions().hourCycle;
    return cycle === "h11" || cycle === "h12";
  } catch {
    return false;
  }
}
function clockText(at) {
  const m = Math.max(0, minutesOf(at));
  try {
    return new Intl.DateTimeFormat(void 0, { hour: "numeric", minute: "2-digit" }).format(new Date(2e3, 0, 1, Math.floor(m / 60), m % 60));
  } catch {
    return at;
  }
}
function dayPeriods() {
  try {
    const format = new Intl.DateTimeFormat(void 0, { hour: "numeric", hour12: true });
    const at = (h) => (format.formatToParts(new Date(2e3, 0, 1, h)).find((part) => part.type === "dayPeriod") || {}).value;
    return [at(9) || "AM", at(21) || "PM"];
  } catch {
    return ["AM", "PM"];
  }
}
function Wheel({ items, index, onPick, label }) {
  const ref = useRef3(null);
  const n = items.length;
  const place = (k) => {
    if (ref.current) ref.current.scrollTop = (k - 2) * ROW;
  };
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const centred = Math.round(el.scrollTop / ROW) + 2;
    if (centred < n || centred >= 2 * n || centred % n !== index) place(n + index);
  }, [index, n]);
  useEffect3(() => {
    const el = ref.current;
    if (!el) return void 0;
    const settle = () => {
      const k = Math.round(el.scrollTop / ROW) + 2;
      const i = (k % n + n) % n;
      if (k < n || k >= 2 * n) place(n + i);
      if (i !== index) onPick(i);
    };
    el.addEventListener("scrollend", settle);
    return () => el.removeEventListener("scrollend", settle);
  });
  const onKeyDown = (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    onPick((index + (event.key === "ArrowDown" ? 1 : n - 1)) % n);
  };
  return /* @__PURE__ */ jsx5("div", { "aria-label": label, className: "ae-wheel", onKeyDown, ref, role: "listbox", tabIndex: 0, children: [0, 1, 2].map(
    (copy) => items.map((item, i) => /* @__PURE__ */ jsx5(
      "button",
      {
        "aria-hidden": copy === 1 ? void 0 : true,
        "aria-selected": copy === 1 ? i === index : void 0,
        className: "ae-wheel-item",
        "data-on": i === index ? "" : void 0,
        onClick: () => onPick(i),
        role: copy === 1 ? "option" : void 0,
        tabIndex: -1,
        type: "button",
        children: item
      },
      `${copy}-${i}`
    ))
  ) });
}
function TimeWheel({ value, onChange, label }) {
  const tr = useT();
  const twelve = useMemo(twelveHour, []);
  const periods = useMemo(dayPeriods, []);
  const total = Math.max(0, minutesOf(value));
  const hour = Math.floor(total / 60);
  const minute = total % 60;
  const minutes = useMemo(() => {
    const out = [];
    for (let m = 0; m < 60; m += 5) out.push(m);
    if (!out.includes(minute)) out.push(minute);
    return out.sort((a, b) => a - b);
  }, [minute]);
  const pm = hour >= 12;
  const hours = twelve ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : Array.from({ length: 24 }, (_, h) => h);
  const set = (h, m) => onChange(formatMinutes(h * 60 + m));
  return /* @__PURE__ */ jsxs3(sdk.Popover, { children: [
    /* @__PURE__ */ jsx5(sdk.PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs3("button", { "aria-label": label, className: "ae-select ae-time", type: "button", children: [
      /* @__PURE__ */ jsx5("span", { children: clockText(value) }),
      /* @__PURE__ */ jsx5(sdk.Codicon, { name: "watch" })
    ] }) }),
    /* @__PURE__ */ jsx5(sdk.PopoverContent, { align: "start", className: "ae-wheel-pop", side: "bottom", children: /* @__PURE__ */ jsxs3("div", { className: "ae-wheels", children: [
      /* @__PURE__ */ jsx5(
        Wheel,
        {
          index: twelve ? hour % 12 : hour,
          items: hours.map((h) => twelve ? String(h) : String(h).padStart(2, "0")),
          label: tr("schedule.hours"),
          onPick: (i) => set(twelve ? i + (pm ? 12 : 0) : i, minute)
        }
      ),
      /* @__PURE__ */ jsx5("span", { className: "ae-wheel-sep", children: ":" }),
      /* @__PURE__ */ jsx5(
        Wheel,
        {
          index: minutes.indexOf(minute),
          items: minutes.map((m) => String(m).padStart(2, "0")),
          label: tr("schedule.minutes"),
          onPick: (i) => set(hour, minutes[i])
        }
      ),
      twelve ? /* @__PURE__ */ jsx5("div", { className: "ae-wheel-period", children: periods.map((period, i) => /* @__PURE__ */ jsx5("button", { "aria-pressed": pm === (i === 1), onClick: () => set(hour % 12 + (i ? 12 : 0), minute), type: "button", children: period }, period)) }) : null
    ] }) })
  ] });
}
function Timeline({ schedule, list, catalog, minutes }) {
  const tr = useT();
  const slots = schedule.slots;
  const parts2 = [];
  for (let i = 0; i < slots.length; i++) {
    const start = minutesOf(slots[i].at);
    const end = minutesOf(slots[(i + 1) % slots.length].at);
    const ranges = end > start ? [[start, end]] : [[start, 1440], [0, end]];
    for (const [a, b] of ranges) {
      if (b <= a) continue;
      parts2.push(
        /* @__PURE__ */ jsx5(
          "div",
          {
            className: "ae-tl-part",
            style: { left: `${a / 1440 * 100}%`, width: `${(b - a) / 1440 * 100}%`, background: swatch(slots[i].theme, list, catalog) },
            title: tr("schedule.slot", { part: partName(tr, SLOT_NAMES[slots.length === 2 ? i ? 2 : 0 : i]), name: themeLabel(slots[i].theme, list, tr) })
          },
          `${i}-${a}`
        )
      );
    }
  }
  return /* @__PURE__ */ jsxs3("div", { className: "ae-tl", "aria-hidden": "true", children: [
    parts2,
    /* @__PURE__ */ jsx5("div", { className: "ae-tl-now", style: { left: `${minutes / 1440 * 100}%` } }),
    /* @__PURE__ */ jsx5("div", { className: "ae-tl-hours", children: ["00", "06", "12", "18", "24"].map((h) => /* @__PURE__ */ jsx5("span", { children: h }, h)) })
  ] });
}
function ScheduleSection() {
  const tr = useT();
  const settings = sdk.useValue($settings);
  const listed = sdk.useValue($themeList);
  const seen = sdk.useValue($seenColours);
  const list = useMemo(() => listed.map((t2) => t2.colors || !seen[t2.name] ? t2 : { ...t2, colors: seen[t2.name] }), [listed, seen]);
  const catalog = sdk.useValue($catalog);
  const current = sdk.useValue($themeName);
  const schedule = cleanSchedule(settings.schedule);
  const now = scheduleNow();
  const names = (schedule.slots.length === 2 ? [SLOT_NAMES[0], SLOT_NAMES[2]] : SLOT_NAMES).map((name) => partName(tr, name));
  const system = systemZone();
  const zoneOptions = [{ value: "", label: system ? tr("schedule.computerZone", { zone: system }) : tr("schedule.computer") }, ...zones().map((z) => ({ value: z, label: z.replace(/_/g, " ") }))];
  const setSlot = (i, patch) => setSchedule({ slots: schedule.slots.map((s, j) => j === i ? { ...s, ...patch } : s) });
  const setCount = (value) => {
    if (value === "3" && schedule.slots.length === 2) {
      setSchedule({ slots: THREE.map((at, i) => ({ at, theme: i === 0 ? schedule.slots[0].theme : i === 2 ? schedule.slots[1].theme : "" })) });
    } else if (value === "2" && schedule.slots.length === 3) {
      setSchedule({ slots: [schedule.slots[0], schedule.slots[2]] });
    }
  };
  const nextAt = formatMinutes(now.end);
  const wanted = schedule.slots[now.index].theme;
  let status = "";
  if (schedule.on) {
    if (now.held) status = tr("schedule.paused", { name: themeLabel(current, list, tr), time: nextAt });
    else if (wanted) status = tr("schedule.until", { part: names[now.index], name: themeLabel(wanted, list, tr), time: nextAt });
    else status = tr("schedule.keeps", { part: names[now.index], time: nextAt });
  }
  return /* @__PURE__ */ jsxs3("div", { className: "ae-sched", children: [
    /* @__PURE__ */ jsx5(
      sdk.ToggleRow,
      {
        checked: schedule.on,
        description: tr("schedule.toggleDesc"),
        label: tr("schedule.toggle"),
        onChange: (on) => setSchedule({ on, hold: "" })
      }
    ),
    schedule.on ? /* @__PURE__ */ jsxs3("div", { className: "ae-sched-body", children: [
      /* @__PURE__ */ jsx5(Timeline, { catalog, list, minutes: now.minutes, schedule }),
      /* @__PURE__ */ jsxs3("div", { className: "ae-sched-status", children: [
        /* @__PURE__ */ jsx5("span", { children: status }),
        now.held ? /* @__PURE__ */ jsx5(sdk.Button, { onClick: () => resumeSchedule(), size: "sm", variant: "secondary", children: tr("schedule.resumeNow") }) : null
      ] }),
      /* @__PURE__ */ jsx5(
        sdk.ListRow,
        {
          action: /* @__PURE__ */ jsx5(sdk.SegmentedControl, { onChange: setCount, options: countChoices(tr), sizing: "content", value: String(schedule.slots.length) }),
          description: tr("schedule.partsDesc"),
          title: tr("schedule.parts")
        }
      ),
      schedule.slots.map((slot, i) => /* @__PURE__ */ jsxs3("div", { className: "ae-sched-slot", children: [
        /* @__PURE__ */ jsx5("span", { className: "ae-sched-swatch", style: { background: swatch(slot.theme, list, catalog) } }),
        /* @__PURE__ */ jsx5("span", { className: "ae-sched-name", children: names[i] }),
        /* @__PURE__ */ jsx5(TimeWheel, { label: tr("schedule.startsAt", { part: names[i] }), onChange: (at) => setSlot(i, { at }), value: slot.at }),
        /* @__PURE__ */ jsx5(
          ThemeGrid,
          {
            catalog,
            label: tr("schedule.themeOf", { part: names[i] }),
            list,
            onChange: (value) => setSlot(i, { theme: value }),
            value: slot.theme
          }
        )
      ] }, `${i}-${schedule.slots.length}`)),
      /* @__PURE__ */ jsx5(
        sdk.ListRow,
        {
          action: /* @__PURE__ */ jsx5(Picker, { label: tr("schedule.zone"), onChange: (value) => setSchedule({ zone: value === "__none" ? "" : value }), options: zoneOptions, value: schedule.zone }),
          description: tr("schedule.zoneDesc"),
          title: tr("schedule.zone")
        }
      )
    ] }) : null
  ] });
}

// desktop-src/ui/settings.jsx
import { Fragment, jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
var MOTION = ["full", "calm", "still"];
var STRENGTH2 = ["calm", "balanced", "vivid"];
var LIVING_CHOICES = ["off", "ambient", "reactive"];
var QUALITY2 = ["battery", "balanced", "high"];
var choices = (tr, group, ids) => ids.map((id) => ({ id, label: tr(`settings.${group}.${id}`) }));
function MotionControl({ compact = false }) {
  const tr = useT();
  const settings = sdk.useValue($settings);
  return /* @__PURE__ */ jsx6(
    sdk.SegmentedControl,
    {
      onChange: (motion) => updateSettings({ motion }),
      options: choices(tr, "motion", MOTION),
      sizing: compact ? "equal" : "content",
      value: settings.motion
    }
  );
}
function StrengthControl() {
  const tr = useT();
  const settings = sdk.useValue($settings);
  return /* @__PURE__ */ jsx6(
    sdk.SegmentedControl,
    {
      onChange: (strength) => updateSettings({ strength }),
      options: choices(tr, "strength", STRENGTH2),
      sizing: "equal",
      value: settings.strength || "balanced"
    }
  );
}
function PointerSelect() {
  const tr = useT();
  const settings = sdk.useValue($settings);
  const choice = pointerChoice(settings);
  const pick = (id) => updateSettings({ pointer: id !== "off", pointerSet: true, pointerMode: id === "off" ? settings.pointerMode || "auto" : id });
  if (sdk.Select && sdk.SelectTrigger && sdk.SelectContent && sdk.SelectItem && sdk.SelectValue) {
    return /* @__PURE__ */ jsxs4(sdk.Select, { onValueChange: pick, value: choice, children: [
      /* @__PURE__ */ jsx6(sdk.SelectTrigger, { "aria-label": tr("settings.pointer.title"), className: "ae-select-trigger", children: /* @__PURE__ */ jsx6(sdk.SelectValue, {}) }),
      /* @__PURE__ */ jsx6(sdk.SelectContent, { children: POINTER_CHOICES.map((c) => /* @__PURE__ */ jsx6(sdk.SelectItem, { value: c.id, children: tr(`settings.pointer.${c.id}`) }, c.id)) })
    ] });
  }
  return /* @__PURE__ */ jsx6("select", { "aria-label": tr("settings.pointer.title"), className: "ae-select", onChange: (event) => pick(event.target.value), value: choice, children: POINTER_CHOICES.map((c) => /* @__PURE__ */ jsx6("option", { value: c.id, children: tr(`settings.pointer.${c.id}`) }, c.id)) });
}
var FLAKES2 = Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ jsx6("i", {}, i));
function Picture({ kind, pick }) {
  return /* @__PURE__ */ jsxs4("span", { "aria-hidden": "true", className: "ae-pic", "data-kind": kind, "data-pick": pick, children: [
    /* @__PURE__ */ jsx6("span", { className: "ae-pic-glow" }),
    /* @__PURE__ */ jsx6("span", { className: "ae-pic-flakes", children: FLAKES2 }),
    /* @__PURE__ */ jsx6("span", { className: "ae-pic-veil" }),
    /* @__PURE__ */ jsx6("span", { className: "ae-pic-ring" }),
    /* @__PURE__ */ jsxs4("span", { className: "ae-pic-lines", children: [
      /* @__PURE__ */ jsx6("i", {}),
      /* @__PURE__ */ jsx6("i", {})
    ] })
  ] });
}
function PictureChoice({ group, ids, value, onChange, bare = false }) {
  const tr = useT();
  return /* @__PURE__ */ jsxs4("div", { className: "ae-pick", children: [
    /* @__PURE__ */ jsxs4("div", { children: [
      bare ? null : /* @__PURE__ */ jsx6("div", { className: "ae-pick-title", children: tr(`settings.${group}.title`) }),
      /* @__PURE__ */ jsx6("div", { className: "ae-pick-desc", children: tr(`settings.${group}.desc`) })
    ] }),
    /* @__PURE__ */ jsx6("div", { "aria-label": tr(`settings.${group}.title`), className: "ae-choices", role: "radiogroup", children: ids.map((id) => /* @__PURE__ */ jsxs4("button", { "aria-checked": id === value, className: "ae-choice", onClick: () => onChange(id), role: "radio", type: "button", children: [
      /* @__PURE__ */ jsx6(Picture, { kind: group, pick: id }),
      /* @__PURE__ */ jsx6("span", { children: tr(`settings.${group}.${id}`) })
    ] }, id)) })
  ] });
}
function GlassSlider({ id, settings }) {
  const tr = useT();
  const value = Math.round((typeof settings[id] === "number" ? settings[id] : 1) * 100);
  return /* @__PURE__ */ jsx6(
    sdk.ListRow,
    {
      action: /* @__PURE__ */ jsxs4("label", { className: "ae-glass-slider", children: [
        /* @__PURE__ */ jsx6(
          "input",
          {
            "aria-label": tr(`settings.${id}.label`),
            className: "ae-fin-range",
            max: 200,
            min: 0,
            onChange: (event) => updateSettings({ [id]: Number(event.target.value) / 100 }),
            onDoubleClick: () => updateSettings({ [id]: 1 }),
            step: 5,
            type: "range",
            value
          }
        ),
        /* @__PURE__ */ jsxs4("span", { className: "ae-fin-val", children: [
          value,
          "%"
        ] })
      ] }),
      description: tr(`settings.${id}.desc`),
      title: tr(`settings.${id}.label`)
    }
  );
}
function Section({ title, children }) {
  return /* @__PURE__ */ jsxs4("section", { className: "ae-sect", children: [
    /* @__PURE__ */ jsx6("h3", { className: "ae-sect-title", children: title }),
    children
  ] });
}
function SettingsPage() {
  const tr = useT();
  const settings = sdk.useValue($settings);
  const osReduced = reducedMotion();
  return /* @__PURE__ */ jsxs4("div", { className: "ae-settings", children: [
    /* @__PURE__ */ jsx6(Styles, {}),
    /* @__PURE__ */ jsx6(
      sdk.ListRow,
      {
        action: /* @__PURE__ */ jsx6(sdk.Button, { onClick: () => sdk.host.navigate("/aether"), size: "sm", children: tr("settings.gallery.open") }),
        description: tr("settings.gallery.desc"),
        title: tr("settings.gallery.title")
      }
    ),
    /* @__PURE__ */ jsxs4(Section, { title: tr("settings.section.look"), children: [
      /* @__PURE__ */ jsx6(PictureChoice, { group: "motion", ids: MOTION, onChange: (motion) => updateSettings({ motion }), value: settings.motion }),
      /* @__PURE__ */ jsx6(
        PictureChoice,
        {
          group: "strength",
          ids: STRENGTH2,
          onChange: (strength) => updateSettings({ strength }),
          value: settings.strength || "balanced"
        }
      ),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.sidebarGlass !== false,
          description: tr("settings.glass.desc"),
          label: tr("settings.glass.label"),
          onChange: (value) => updateSettings({ sidebarGlass: value })
        }
      ),
      settings.sidebarGlass !== false ? /* @__PURE__ */ jsxs4(Fragment, { children: [
        /* @__PURE__ */ jsx6(GlassSlider, { id: "glassTint", settings }),
        /* @__PURE__ */ jsx6(GlassSlider, { id: "glassBlur", settings }),
        /* @__PURE__ */ jsx6(GlassSlider, { id: "glassShine", settings })
      ] }) : null,
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.touches !== false,
          description: tr("settings.touches.desc"),
          label: tr("settings.touches.label"),
          onChange: (value) => updateSettings({ touches: value })
        }
      ),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.chatSnowAll === true,
          description: tr("settings.chatSnow.desc"),
          label: tr("settings.chatSnow.label"),
          onChange: (value) => updateSettings({ chatSnowAll: value })
        }
      ),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.frostAll === true,
          description: tr("settings.frostAll.desc"),
          label: tr("settings.frostAll.label"),
          onChange: (value) => updateSettings({ frostAll: value })
        }
      )
    ] }),
    /* @__PURE__ */ jsxs4(Section, { title: tr("settings.living.title"), children: [
      /* @__PURE__ */ jsx6(
        PictureChoice,
        {
          bare: true,
          group: "living",
          ids: LIVING_CHOICES,
          onChange: (living) => updateSettings({ living, livingSet: true }),
          value: settings.living || "off"
        }
      ),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.seasonal !== false,
          description: tr("settings.seasonal.desc"),
          disabled: settings.living === "off",
          label: tr("settings.seasonal.label"),
          onChange: (value) => updateSettings({ seasonal: value })
        }
      ),
      /* @__PURE__ */ jsx6(ScheduleSection, {})
    ] }),
    /* @__PURE__ */ jsxs4(Section, { title: tr("settings.section.speed"), children: [
      /* @__PURE__ */ jsx6(PictureChoice, { group: "quality", ids: QUALITY2, onChange: (quality) => updateSettings({ quality }), value: settings.quality }),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.followReducedMotion,
          description: tr(osReduced ? "settings.reduced.on" : "settings.reduced.off"),
          label: tr("settings.reduced.label"),
          onChange: (value) => updateSettings({ followReducedMotion: value })
        }
      ),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.pauseUnfocused,
          description: tr("settings.pause.desc"),
          label: tr("settings.pause.label"),
          onChange: (value) => updateSettings({ pauseUnfocused: value })
        }
      )
    ] }),
    /* @__PURE__ */ jsxs4(Section, { title: tr("settings.section.more"), children: [
      /* @__PURE__ */ jsx6(
        sdk.ListRow,
        {
          action: /* @__PURE__ */ jsx6(PointerSelect, {}),
          description: tr("settings.pointer.desc", {
            modes: POINTER_MODES.map((m) => tr("settings.pointer.mode", { name: tr(`settings.pointer.${m.id}`), note: tr(`settings.pointer.${m.id}Note`) })).join(", ")
          }),
          title: tr("settings.pointer.title")
        }
      ),
      /* @__PURE__ */ jsx6(
        sdk.ToggleRow,
        {
          checked: settings.toast,
          description: tr("settings.toast.desc"),
          label: tr("settings.toast.label"),
          onChange: (value) => updateSettings({ toast: value })
        }
      )
    ] })
  ] });
}

// desktop-src/ui/chip.jsx
import { jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
function ScheduleLine({ settings, onResume }) {
  const tr = useT();
  if (!settings.schedule || !settings.schedule.on) return null;
  const now = scheduleNow();
  const names = (now.schedule.slots.length === 2 ? [SLOT_NAMES[0], SLOT_NAMES[2]] : SLOT_NAMES).map((part) => tr(`parts.${part.toLowerCase()}`));
  const next = names[(now.index + 1) % names.length];
  return /* @__PURE__ */ jsxs5("div", { className: "ae-pop-sched", children: [
    /* @__PURE__ */ jsx7(sdk.Codicon, { name: "clock" }),
    /* @__PURE__ */ jsx7("span", { children: now.held ? tr("chip.paused", { time: formatMinutes(now.end) }) : tr("chip.next", { part: next, time: formatMinutes(now.end) }) }),
    now.held ? /* @__PURE__ */ jsx7(sdk.Button, { onClick: onResume, size: "sm", variant: "ghost", children: tr("common.resume") }) : null
  ] });
}
function StatusChip() {
  const tr = useT();
  const active = sdk.useValue($active);
  const settings = sdk.useValue($settings);
  const [open, setOpen] = useState4(false);
  if (!active) return null;
  const run = (fn) => () => {
    setOpen(false);
    fn();
  };
  return /* @__PURE__ */ jsxs5(sdk.Popover, { onOpenChange: setOpen, open, children: [
    /* @__PURE__ */ jsx7(sdk.PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs5("button", { "aria-label": tr("chip.aria", { name: active.label }), className: "ae-chip", type: "button", children: [
      /* @__PURE__ */ jsx7(Styles, {}),
      /* @__PURE__ */ jsx7("span", { className: "ae-dot", "data-on": "" }),
      active.label
    ] }) }),
    /* @__PURE__ */ jsx7(sdk.PopoverContent, { align: "end", side: "top", children: /* @__PURE__ */ jsxs5("div", { className: "ae-pop", children: [
      /* @__PURE__ */ jsx7("div", { className: "ae-pop-title", children: active.label }),
      /* @__PURE__ */ jsx7("div", { style: { fontSize: "0.75rem", color: "var(--ui-text-secondary)" }, children: describe(active, tr) }),
      /* @__PURE__ */ jsx7(MotionControl, { compact: true }),
      /* @__PURE__ */ jsx7(StrengthControl, {}),
      /* @__PURE__ */ jsx7(ScheduleLine, { settings, onResume: run(resumeSchedule) }),
      /* @__PURE__ */ jsxs5("div", { style: { display: "flex", gap: 6 }, children: [
        /* @__PURE__ */ jsx7(sdk.Button, { onClick: run(() => openEditor(active.slug)), size: "sm", variant: "secondary", children: tr("common.customise") }),
        /* @__PURE__ */ jsx7(sdk.Button, { onClick: run(() => sdk.host.navigate("/aether")), size: "sm", variant: "secondary", children: tr("common.gallery") }),
        /* @__PURE__ */ jsx7(sdk.Button, { onClick: run(() => turnOff()), size: "sm", variant: "ghost", children: tr("common.off") })
      ] }),
      /* @__PURE__ */ jsxs5(sdk.Button, { className: "ae-pop-settings", onClick: run(openSettings), size: "sm", variant: "ghost", children: [
        /* @__PURE__ */ jsx7(sdk.Codicon, { name: "settings-gear" }),
        " ",
        tr("chip.allSettings")
      ] })
    ] }) })
  ] });
}

// desktop-src/ui/editor.jsx
import { useEffect as useEffect4, useMemo as useMemo2, useRef as useRef4, useState as useState5 } from "react";

// desktop-src/harmony.js
var HARMONIES = [
  { id: "analogous", label: "Analogous", weight: 3, offsets: (rng) => {
    const s = 24 + rng() * 16;
    return [0, s, -s];
  } },
  { id: "complementary", label: "Complementary", weight: 3, offsets: () => [0, 180] },
  { id: "split", label: "Split complementary", weight: 2, offsets: (rng) => {
    const s = 24 + rng() * 12;
    return [0, 180 - s, 180 + s];
  } },
  { id: "triadic", label: "Triadic", weight: 2, offsets: () => [0, 120, 240] },
  { id: "monochrome", label: "Monochrome", weight: 1, offsets: () => [0] }
];
var HUE_NAMES = [
  [12, "pink"],
  [40, "red"],
  [65, "orange"],
  [95, "gold"],
  [120, "yellow"],
  [160, "green"],
  [185, "teal"],
  [225, "cyan"],
  [275, "blue"],
  [310, "violet"],
  [345, "magenta"],
  [361, "pink"]
];
var ACCENT_MIN_CHROMA = 0.12;
var ACCENT_NEEDED_CHROMA = 0.18;
var INNER_MIN_CHROMA = 0.05;
var JITTER = 12;
var toLinear = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
var toGamma = (c) => c <= 31308e-7 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
var wrap = (h) => (h % 360 + 360) % 360;
function oklabToLinear(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
}
var inGamut = (lin) => lin.every((c) => c >= -1e-4 && c <= 1 + 1e-4);
function linearAt(L, C, h) {
  const rad = h * Math.PI / 180;
  return oklabToLinear(L, C * Math.cos(rad), C * Math.sin(rad));
}
function hexToOklch(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  const [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), h: wrap(Math.atan2(B, A) * 180 / Math.PI) };
}
function maxChroma(L, h) {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(linearAt(L, mid, h))) lo = mid;
    else hi = mid;
  }
  return lo;
}
function oklchToHex(L, C, h) {
  const lightness = Math.min(1, Math.max(0, L));
  const chroma = Math.min(Math.max(0, C), maxChroma(lightness, wrap(h)));
  return "#" + linearAt(lightness, chroma, wrap(h)).map((c) => Math.round(toGamma(Math.min(1, Math.max(0, c))) * 255)).map((v) => v.toString(16).padStart(2, "0")).join("");
}
function hueName(h) {
  const hue = wrap(h);
  return HUE_NAMES.find(([top]) => hue < top)[1];
}
function pickHarmony(rng) {
  const total = HARMONIES.reduce((sum, h) => sum + h.weight, 0);
  let roll = rng() * total;
  for (const harmony of HARMONIES) {
    roll -= harmony.weight;
    if (roll < 0) return harmony;
  }
  return HARMONIES[0];
}
function fit(colour, h) {
  if (colour.C < 0.03) return 1;
  const kept = Math.min(1, maxChroma(colour.L, h) / colour.C);
  const hue = wrap(h);
  return hue > 60 && hue < 130 && colour.L < 0.62 ? kept * 0.5 : kept;
}
var sameHex = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
function randomHarmony(current, rng = Math.random) {
  const bg = hexToOklch(current.background);
  const acc = hexToOklch(current.accent);
  const accChroma = Math.max(acc.C, ACCENT_MIN_CHROMA);
  const harmony = pickHarmony(rng);
  const offsets = harmony.offsets(rng);
  const accentOffset = offsets.length > 1 ? offsets[1] : 0;
  let best = null;
  for (let i = 0; i < 48; i++) {
    const h0 = rng() * 360;
    const score = Math.min(fit(bg, h0), fit({ L: acc.L, C: Math.min(accChroma, ACCENT_NEEDED_CHROMA) }, h0 + accentOffset));
    if (!best || score > best.score) best = { h0, score };
    if (score >= 0.92) break;
  }
  const anchors = offsets.map((o) => wrap(best.h0 + o));
  const background = oklchToHex(bg.L, bg.C, anchors[0]);
  const accent = oklchToHex(acc.L, accChroma, wrap(best.h0 + accentOffset));
  const n = current.stops.length;
  const stops = current.stops.map((hex, i) => {
    if (sameHex(hex, current.background)) return background;
    if (sameHex(hex, current.accent)) return accent;
    const stop = hexToOklch(hex);
    const t2 = n > 1 ? i / (n - 1) : 0;
    const k = Math.min(anchors.length - 1, Math.floor(t2 ** 1.5 * anchors.length));
    const midTone = i > 0 && i < n - 1 && stop.L > 0.25 && stop.L < 0.85;
    const chroma = midTone ? Math.max(stop.C, INNER_MIN_CHROMA) : stop.C;
    return oklchToHex(stop.L, chroma, anchors[k] + (rng() - 0.5) * JITTER);
  });
  return { harmony: harmony.id, label: harmony.label, hue: hueName(anchors[0]), anchors, background, accent, stops };
}

// desktop-src/ui/editor.jsx
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
var MAX_STOPS = 5;
var MIN_STOPS = 2;
var PICKER_ORDER = ["none", "dither", "halftone", "ascii", "braille", "pixel", "crt", "scanlines", "glitch", "grain"];
var SIZED = /* @__PURE__ */ new Set(["dither", "pixel", "halftone", "ascii", "braille", "scanlines", "crt"]);
var PATTERNS = ["bayer2", "bayer4", "bayer8", "noise"];
var FINISH_BY_STYLE = Object.fromEntries(FINISHES.map((f) => [f.style, f]));
function startingColours(record) {
  const c = record.theme.colors;
  return { background: c.background, accent: c.primary, foreground: c.foreground, stops: [...record.scene.colors] };
}
function startingFinish(record) {
  const f = record.scene.finish || {};
  return { style: f.style || "none", pixel: f.pixel || 2, pattern: f.pattern || "bayer4" };
}
var sameFinish = (a, b) => a.style === b.style && a.pixel === b.pixel && a.pattern === b.pattern;
function autoLabel(record, coloursChanged, finishChanged, style, tr) {
  if (record.source !== "preset") return record.label;
  if (finishChanged && !coloursChanged) return tr("editor.withFinish", { name: record.label, finish: tr(`editor.finishWords.${style}`) });
  return tr("editor.custom", { name: record.label });
}
function Finish({ finish, onChange, start }) {
  const tr = useT();
  const pick = (style) => {
    if (style === finish.style) return;
    if (style === start.style) onChange(start);
    else onChange({ style, pixel: (FINISH_BY_STYLE[style] || {}).pixel || 2, pattern: "bayer4" });
  };
  const styles = PICKER_ORDER.filter((style) => FINISH_BY_STYLE[style]).map((style) => ({ value: style, label: tr(`editor.finishes.${style}`) }));
  return /* @__PURE__ */ jsxs6("section", { className: "ae-ed-sec", children: [
    /* @__PURE__ */ jsx8("div", { className: "ae-ed-head", children: /* @__PURE__ */ jsx8("span", { className: "ae-ed-legend", children: tr("editor.finish") }) }),
    /* @__PURE__ */ jsxs6("div", { className: "ae-ed-finish", children: [
      /* @__PURE__ */ jsx8(Picker, { className: "ae-ed-style", label: tr("editor.finish"), onChange: pick, options: styles, value: finish.style }),
      SIZED.has(finish.style) ? /* @__PURE__ */ jsxs6("label", { className: "ae-ed-size", children: [
        /* @__PURE__ */ jsx8("span", { children: tr("editor.size") }),
        /* @__PURE__ */ jsx8(
          "input",
          {
            "aria-label": tr("editor.finishSize"),
            className: "ae-fin-range",
            max: 24,
            min: 1,
            onChange: (event) => onChange({ ...finish, pixel: Number(event.target.value) }),
            step: 1,
            type: "range",
            value: finish.pixel
          }
        ),
        /* @__PURE__ */ jsxs6("span", { className: "ae-fin-val", children: [
          finish.pixel,
          "px"
        ] })
      ] }) : null,
      finish.style === "dither" ? /* @__PURE__ */ jsx8(
        Picker,
        {
          className: "ae-ed-pattern",
          label: tr("editor.ditherPattern"),
          onChange: (id) => onChange({ ...finish, pattern: id }),
          options: PATTERNS.map((id) => ({ value: id, label: tr(`editor.patterns.${id}`) })),
          value: finish.pattern
        }
      ) : null
    ] }),
    /* @__PURE__ */ jsx8("div", { className: "ae-ed-hint", children: tr(`editor.finishNotes.${finish.style}`) })
  ] });
}
function SwitchRow({ checked, label, onChange, title }) {
  return /* @__PURE__ */ jsxs6("label", { className: "ae-ed-switch", title, children: [
    /* @__PURE__ */ jsx8("span", { children: label }),
    sdk.Switch ? /* @__PURE__ */ jsx8(sdk.Switch, { checked, onCheckedChange: onChange, size: "xs" }) : /* @__PURE__ */ jsx8("input", { checked, onChange: (event) => onChange(event.target.checked), type: "checkbox" })
  ] });
}
function Extras({ base }) {
  const tr = useT();
  const settings = sdk.useValue($settings);
  const own = settings.perTheme && settings.perTheme[base.slug] || {};
  const set = (patch) => updateThemeSettings(base.slug, patch);
  const weathers = allowedWeather(base.scene);
  const snowy = Boolean(base.scene.touches) || weathers.includes("snow");
  const ownSnow = base.scene.touches && base.scene.touches.chatbox_snow !== false || weathers.includes("snow");
  const chatSnow = typeof own.chatSnow === "boolean" ? own.chatSnow : settings.chatSnowAll === true || ownSnow && own.touches !== false && settings.touches !== false;
  const ownFrost = Boolean(base.scene.touches && base.scene.touches.frost);
  const frost = typeof own.frost === "boolean" ? own.frost : settings.frostAll === true || ownFrost && own.touches !== false && settings.touches !== false;
  return /* @__PURE__ */ jsxs6("section", { className: "ae-ed-sec", children: [
    /* @__PURE__ */ jsxs6("div", { className: "ae-ed-head", children: [
      /* @__PURE__ */ jsx8("span", { className: "ae-ed-legend", children: tr("editor.extras") }),
      /* @__PURE__ */ jsx8("span", { className: "ae-ed-hint", children: tr("editor.extrasNote") })
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "ae-ed-switches", children: [
      snowy ? /* @__PURE__ */ jsx8(SwitchRow, { checked: own.touches !== false, label: tr("editor.extraSnow"), onChange: (value) => set({ touches: value }) }) : null,
      /* @__PURE__ */ jsx8(SwitchRow, { checked: chatSnow, label: tr("editor.extraChatSnow"), onChange: (value) => set({ chatSnow: value }) }),
      /* @__PURE__ */ jsx8(SwitchRow, { checked: frost, label: tr("editor.extraFrost"), onChange: (value) => set({ frost: value }) }),
      weathers.length > 1 ? /* @__PURE__ */ jsx8(SwitchRow, { checked: own.weather !== false, label: tr("editor.extraWeather"), onChange: (value) => set({ weather: value }) }) : null,
      /* @__PURE__ */ jsx8(
        SwitchRow,
        {
          checked: own.reactions !== false,
          label: tr("editor.extraReactions"),
          onChange: (value) => set({ reactions: value }),
          title: tr("editor.extraReactionsNote")
        }
      )
    ] })
  ] });
}
function Editor({ base }) {
  const tr = useT();
  const agent = sdk.useValue($agentHalf);
  const start = useMemo2(() => startingColours(base), [base]);
  const startFinish = useMemo2(() => startingFinish(base), [base]);
  const [colours, setColours] = useState5(start);
  const [finish, setFinish] = useState5(startFinish);
  const [textChosen, setTextChosen] = useState5(false);
  const [label, setLabel] = useState5(null);
  const [harmony, setHarmony] = useState5("");
  const [result, setResult] = useState5(null);
  const [status, setStatus] = useState5("checking");
  const [error, setError] = useState5("");
  const [attempt, setAttempt] = useState5(0);
  const ticket = useRef4(0);
  const coloursChanged = textChosen || JSON.stringify(colours) !== JSON.stringify(start);
  const finishChanged = !sameFinish(finish, startFinish);
  const name = label ?? autoLabel(base, coloursChanged, finishChanged, finish.style, tr);
  const params = useMemo2(() => {
    const out = { base: base.slug, background: colours.background, accent: colours.accent, scene_colors: colours.stops };
    if (name.trim()) out.label = name.trim();
    if (textChosen) out.foreground = colours.foreground;
    if (finishChanged) out.finish = { ...finish };
    return out;
  }, [base, colours, name, textChosen, finish, finishChanged]);
  const key = JSON.stringify(params);
  const offline = status === "unavailable" || agent === false;
  useEffect4(() => {
    if (agent === false) {
      setStatus("unavailable");
      sync();
      return void 0;
    }
    const mine = ++ticket.current;
    setStatus((current) => current === "unavailable" ? current : "checking");
    return later(async () => {
      try {
        const out = await previewColours(params);
        if (mine !== ticket.current) return;
        if (out && out.ok) {
          setResult({ key, ...out });
          setError("");
          setStatus("ready");
        } else {
          setError(out && out.error || tr("editor.checkFailed"));
          setStatus("error");
        }
      } catch {
        if (mine !== ticket.current) return;
        setStatus("unavailable");
        later(() => setAttempt((n) => n + 1), 2e3);
      }
    }, 220);
  }, [agent, key, attempt]);
  const fresh = result && result.key === key ? result.record : null;
  const draft = useMemo2(() => {
    if (fresh) return fresh;
    const known = result && result.record || base;
    const colors = { ...known.theme.colors, background: colours.background, primary: colours.accent };
    if (textChosen) colors.foreground = colours.foreground;
    const levels = finish.style === startFinish.style ? (base.scene.finish || {}).levels || 0 : 0;
    const sceneFinish = finishChanged ? { ...base.scene.finish || {}, ...finish, levels } : base.scene.finish;
    return {
      ...base,
      theme: { ...base.theme, colors },
      scene: { ...base.scene, glass: known.scene.glass, colors: colours.stops, finish: sceneFinish }
    };
  }, [fresh, result, base, colours, textChosen, finish, finishChanged, startFinish]);
  const set = (patch) => {
    setHarmony("");
    setColours((current) => ({ ...current, ...patch }));
  };
  const randomize = () => {
    const roll = randomHarmony({ background: start.background, accent: start.accent, stops: start.stops });
    setColours((current) => ({ ...current, background: roll.background, accent: roll.accent, stops: roll.stops }));
    setTextChosen(false);
    setHarmony(tr("editor.harmonyNote", { harmony: tr(`editor.harmonies.${roll.harmony}`), hue: tr(`editor.hues.${roll.hue}`) }));
  };
  const setStop = (index, hex) => set({ stops: colours.stops.map((stop, i) => i === index ? hex : stop) });
  const removeStop = (index) => set({ stops: colours.stops.filter((_, i) => i !== index) });
  const addStop = () => set({ stops: [...colours.stops, colours.stops[colours.stops.length - 1]] });
  const reset = () => {
    setColours(start);
    setFinish(startFinish);
    setTextChosen(false);
    setLabel(null);
    setHarmony("");
  };
  const save = async () => {
    setStatus("saving");
    try {
      const out = await saveColours(params);
      if (out && out.ok) closeEditor();
      else {
        setError(out && out.error || tr("editor.saveFailed"));
        setStatus("error");
      }
    } catch {
      setStatus("unavailable");
      later(() => setAttempt((n) => n + 1), 2e3);
    }
  };
  const notes = fresh && result.notes || [];
  const changed = coloursChanged || finishChanged || label !== null;
  const updating = Boolean(fresh && result.replaces);
  const banner = offline ? tr("editor.needsAgent") : null;
  return /* @__PURE__ */ jsxs6(
    sdk.DialogContent,
    {
      banner,
      bannerTone: "warn",
      className: "ae-ed-dialog",
      fitContent: true,
      onOpenAutoFocus: (event) => event.preventDefault(),
      children: [
        /* @__PURE__ */ jsx8(Styles, {}),
        /* @__PURE__ */ jsxs6(sdk.DialogHeader, { children: [
          /* @__PURE__ */ jsx8(sdk.DialogTitle, { children: tr("editor.title", { name: base.label }) }),
          /* @__PURE__ */ jsx8(sdk.DialogDescription, { children: tr("editor.desc") })
        ] }),
        /* @__PURE__ */ jsxs6("div", { className: "ae-ed", children: [
          /* @__PURE__ */ jsxs6("div", { className: "ae-ed-side", children: [
            /* @__PURE__ */ jsx8(ScenePreview, { animate: true, record: draft }),
            /* @__PURE__ */ jsxs6("div", { "aria-live": "polite", className: "ae-ed-notes", children: [
              harmony ? /* @__PURE__ */ jsx8("div", { className: "ae-ed-note", "data-tone": "quiet", children: harmony }) : null,
              status === "error" ? /* @__PURE__ */ jsx8("div", { className: "ae-ed-note", "data-tone": "error", role: "alert", children: error }) : notes.length ? notes.map((note) => /* @__PURE__ */ jsx8("div", { className: "ae-ed-note", title: note, children: note }, note)) : status === "ready" ? /* @__PURE__ */ jsx8("div", { className: "ae-ed-note", "data-tone": "ok", children: tr("editor.readable") }) : status === "checking" && !offline ? /* @__PURE__ */ jsx8("div", { className: "ae-ed-note", "data-tone": "quiet", children: tr("editor.checking") }) : null
            ] }),
            /* @__PURE__ */ jsx8(Extras, { base })
          ] }),
          /* @__PURE__ */ jsxs6("div", { className: "ae-ed-fields", children: [
            /* @__PURE__ */ jsxs6("label", { className: "ae-ed-name", children: [
              /* @__PURE__ */ jsx8("span", { className: "ae-ed-legend", children: tr("editor.name") }),
              /* @__PURE__ */ jsx8(sdk.Input, { maxLength: 40, onChange: (event) => setLabel(event.target.value), value: name })
            ] }),
            /* @__PURE__ */ jsxs6("section", { className: "ae-ed-sec", children: [
              /* @__PURE__ */ jsxs6("div", { className: "ae-ed-head", children: [
                /* @__PURE__ */ jsx8("span", { className: "ae-ed-legend", children: tr("editor.theme") }),
                /* @__PURE__ */ jsxs6(sdk.Button, { className: "ae-ed-roll", onClick: randomize, size: "xs", title: tr("editor.rollTitle", { name: base.label }), variant: "ghost", children: [
                  /* @__PURE__ */ jsx8(sdk.Codicon, { name: "sparkle" }),
                  " ",
                  tr("editor.roll")
                ] })
              ] }),
              /* @__PURE__ */ jsxs6("div", { className: "ae-tiles", children: [
                /* @__PURE__ */ jsx8(ColourTile, { label: tr("editor.background"), onChange: (hex) => set({ background: hex }), value: colours.background }),
                /* @__PURE__ */ jsx8(ColourTile, { label: tr("editor.accent"), onChange: (hex) => set({ accent: hex }), value: colours.accent }),
                /* @__PURE__ */ jsx8(
                  ColourTile,
                  {
                    label: tr(textChosen ? "editor.text" : "editor.textAuto"),
                    onChange: (hex) => {
                      setTextChosen(true);
                      set({ foreground: hex });
                    },
                    value: fresh && fresh.theme.colors.foreground || colours.foreground
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxs6("section", { className: "ae-ed-sec", children: [
              /* @__PURE__ */ jsx8("div", { className: "ae-ed-head", children: /* @__PURE__ */ jsx8("span", { className: "ae-ed-legend", children: tr("editor.scene") }) }),
              /* @__PURE__ */ jsxs6("div", { className: "ae-strip-row", children: [
                /* @__PURE__ */ jsx8("div", { className: "ae-strip", children: colours.stops.map((stop, i) => {
                  const stopLabel = tr("editor.sceneColour", { n: i + 1 });
                  return /* @__PURE__ */ jsx8(
                    ColourButton,
                    {
                      className: "ae-strip-seg",
                      label: stopLabel,
                      onChange: (hex) => setStop(i, hex),
                      onRemove: colours.stops.length > MIN_STOPS ? () => removeStop(i) : null,
                      removeLabel: tr("editor.remove", { label: stopLabel }),
                      value: stop,
                      children: /* @__PURE__ */ jsx8("span", { style: { backgroundColor: stop } })
                    },
                    i
                  );
                }) }),
                colours.stops.length < MAX_STOPS ? /* @__PURE__ */ jsx8("button", { "aria-label": tr("editor.addScene"), className: "ae-strip-add", onClick: addStop, title: tr("editor.addScene"), type: "button", children: /* @__PURE__ */ jsx8(sdk.Codicon, { name: "add" }) }) : null
              ] })
            ] }),
            /* @__PURE__ */ jsx8(Finish, { finish, onChange: setFinish, start: startFinish })
          ] })
        ] }),
        /* @__PURE__ */ jsxs6(sdk.DialogFooter, { className: "ae-ed-foot", children: [
          /* @__PURE__ */ jsx8(sdk.Button, { className: "ae-ed-reset", disabled: !changed, onClick: reset, variant: "ghost", children: tr("editor.reset") }),
          /* @__PURE__ */ jsx8(sdk.Button, { onClick: () => closeEditor(), variant: "secondary", children: tr("common.cancel") }),
          /* @__PURE__ */ jsx8(sdk.Button, { disabled: offline || status === "saving" || status === "error", onClick: save, children: tr(status === "saving" ? "editor.saving" : updating ? "editor.update" : "editor.save") })
        ] })
      ]
    }
  );
}
function EditorHost() {
  const slug = sdk.useValue($editing);
  const catalog = sdk.useValue($catalog);
  const base = slug ? catalog[slug] : null;
  if (!sdk.Dialog || !sdk.DialogContent) return null;
  return /* @__PURE__ */ jsx8(sdk.Dialog, { onOpenChange: (open) => open ? null : closeEditor(), open: Boolean(base), children: base ? /* @__PURE__ */ jsx8(Editor, { base }, base.slug) : null });
}

// desktop-src/ui/ledge.jsx
import { useEffect as useEffect5, useRef as useRef5 } from "react";
import { jsx as jsx9 } from "react/jsx-runtime";
var STYLE = { position: "absolute", left: 0, right: 0, top: 0, height: 0, borderRadius: "inherit", pointerEvents: "none", visibility: "hidden" };
var count = 0;
function useSession() {
  const scope = typeof sdk.useComposerSession === "function" ? sdk.useComposerSession() : null;
  return scope && (scope.sessionId || scope.storedSessionId) || null;
}
function ComposerLedge() {
  const ref = useRef5(null);
  const session = useSession();
  useEffect5(() => {
    const key = `ledge-${++count}`;
    if (ref.current) surface.addLedge(key, ref.current, session);
    return () => surface.removeLedge(key);
  }, [session]);
  return /* @__PURE__ */ jsx9("span", { "aria-hidden": "true", "data-aether-ledge": "", ref, style: STYLE });
}

// desktop-src/ui/gallery.jsx
import { useMemo as useMemo3, useState as useState6 } from "react";
import { jsx as jsx10, jsxs as jsxs7 } from "react/jsx-runtime";
var WINTER = PRESETS.filter((record) => record.collection === "winter");
var YEAR_ROUND = PRESETS.filter((record) => record.collection !== "winter");
var IDEAS = ["sunset", "terminal", "space", "gold", "tokyo", "forest"];
function askHermes(text) {
  const want = String(text || "").trim();
  if (!want) return false;
  const prompt = t("prompt.make", { want });
  if (sdk.host.composer.submit(null, prompt)) return true;
  sdk.host.newChat();
  let tries = 0;
  const attempt = () => {
    if (sdk.host.composer.submit(null, prompt)) return;
    if (++tries < 16) {
      later(attempt, 150);
      return;
    }
    if (sdk.host.composer.setDraft) sdk.host.composer.setDraft(null, prompt);
    sdk.host.notify({ kind: "info", title: "Aether", message: t("notice.inComposer") });
  };
  later(attempt, 150);
  return true;
}
function ThemeCard({ record, active, onDelete }) {
  const tr = useT();
  const [hover, setHover] = useState6(false);
  const scene = record.scene;
  return /* @__PURE__ */ jsxs7(
    "div",
    {
      className: "ae-cardwrap",
      onBlur: () => setHover(false),
      onFocus: () => setHover(true),
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      children: [
        /* @__PURE__ */ jsxs7(
          "button",
          {
            "aria-pressed": active,
            className: "ae-card",
            "data-active": active ? "" : void 0,
            onClick: () => applyRecord(record, { origin: "user" }),
            title: tr("gallery.applyTitle", { name: record.label }),
            type: "button",
            children: [
              /* @__PURE__ */ jsx10(ScenePreview, { animate: hover || active, record }),
              /* @__PURE__ */ jsxs7("div", { className: "ae-card-body", children: [
                /* @__PURE__ */ jsxs7("div", { className: "ae-card-title", children: [
                  sdk.DecodeText ? /* @__PURE__ */ jsx10(sdk.DecodeText, { active: hover, text: record.label }, hover ? "on" : "off") : /* @__PURE__ */ jsx10("span", { children: record.label }),
                  active ? /* @__PURE__ */ jsx10("span", { className: "ae-on", children: tr("common.on") }) : null
                ] }),
                /* @__PURE__ */ jsx10("div", { className: "ae-card-desc", children: describe(record, tr) }),
                /* @__PURE__ */ jsxs7("div", { className: "ae-tags", children: [
                  /* @__PURE__ */ jsx10("span", { className: "ae-tag", children: scene.engine }),
                  scene.finish.style !== "none" ? /* @__PURE__ */ jsx10("span", { className: "ae-tag", children: scene.finish.style }) : null,
                  /* @__PURE__ */ jsx10("span", { className: "ae-tag", children: record.appearance })
                ] })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs7("div", { className: "ae-card-actions", children: [
          /* @__PURE__ */ jsx10("button", { "aria-label": tr("gallery.customiseAria", { name: record.label }), className: "ae-act", onClick: () => openEditor(record.slug), title: tr("gallery.customiseTitle"), type: "button", children: /* @__PURE__ */ jsx10(sdk.Codicon, { name: "symbol-color" }) }),
          onDelete ? /* @__PURE__ */ jsx10("button", { "aria-label": tr("gallery.deleteAria", { name: record.label }), className: "ae-act", onClick: () => onDelete(record), title: tr("common.delete"), type: "button", children: /* @__PURE__ */ jsx10(sdk.Codicon, { name: "close" }) }) : null
        ] })
      ]
    }
  );
}
function CommunityCard({ entry, active, current }) {
  const tr = useT();
  const { name, label, description, plugin: plugin2, hex, mine } = entry;
  const by = plugin2.author || plugin2.name;
  return /* @__PURE__ */ jsxs7("div", { className: "ae-cardwrap", children: [
    /* @__PURE__ */ jsxs7(
      "button",
      {
        "aria-pressed": active,
        className: "ae-card",
        "data-active": active ? "" : void 0,
        onClick: () => switchTo(name),
        title: tr("gallery.switchTo", { name: label }),
        type: "button",
        children: [
          /* @__PURE__ */ jsxs7("div", { className: "ae-shot", children: [
            plugin2.image ? /* @__PURE__ */ jsx10("img", { alt: "", draggable: false, src: plugin2.image }) : /* @__PURE__ */ jsx10("span", { className: "ae-shot-mark", children: label.slice(0, 1) }),
            hex ? /* @__PURE__ */ jsxs7("span", { className: "ae-shot-accent", children: [
              /* @__PURE__ */ jsx10("span", { className: "ae-shot-dot", style: { background: hex } }),
              tr("gallery.yourAccent")
            ] }) : null
          ] }),
          /* @__PURE__ */ jsxs7("div", { className: "ae-card-body", children: [
            /* @__PURE__ */ jsxs7("div", { className: "ae-card-title", children: [
              /* @__PURE__ */ jsx10("span", { children: label }),
              active ? /* @__PURE__ */ jsx10("span", { className: "ae-on", children: tr("common.on") }) : null
            ] }),
            /* @__PURE__ */ jsx10("div", { className: "ae-card-by", children: tr(hex ? mine ? "gallery.byRecolouredYou" : "gallery.byRecoloured" : "gallery.by", { name: by }) }),
            /* @__PURE__ */ jsx10("div", { className: "ae-card-desc", children: description })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs7("div", { className: "ae-card-actions", children: [
      /* @__PURE__ */ jsx10(
        "button",
        {
          "aria-label": tr("gallery.recolourAria", { name: label }),
          className: "ae-act",
          onClick: () => openRecolour(entry.base || name, hex || null),
          title: tr("gallery.recolourTitle"),
          type: "button",
          children: /* @__PURE__ */ jsx10(sdk.Codicon, { name: "symbol-color" })
        }
      ),
      plugin2.repo ? /* @__PURE__ */ jsx10(
        "button",
        {
          "aria-label": tr("gallery.pageAria", { by, plugin: plugin2.name }),
          className: "ae-act",
          onClick: () => openCreator(plugin2.repo),
          title: tr("gallery.pageTitle", { by }),
          type: "button",
          children: /* @__PURE__ */ jsx10(sdk.Codicon, { name: "link-external" })
        }
      ) : null,
      mine ? /* @__PURE__ */ jsx10("button", { "aria-label": tr("gallery.deleteAria", { name: label }), className: "ae-act", onClick: () => deleteRecolour(name, current), title: tr("gallery.deleteRecolour"), type: "button", children: /* @__PURE__ */ jsx10(sdk.Codicon, { name: "close" }) }) : null
    ] })
  ] });
}
function Ask() {
  const tr = useT();
  const [text, setText] = useState6("");
  const agent = sdk.useValue($agentHalf);
  const submit = (value) => {
    if (askHermes(value)) setText("");
  };
  return /* @__PURE__ */ jsxs7("div", { className: "ae-ask", children: [
    /* @__PURE__ */ jsxs7("div", { className: "ae-ask-row", children: [
      /* @__PURE__ */ jsx10(
        sdk.Textarea,
        {
          "aria-label": tr("gallery.describe"),
          onChange: (event) => setText(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit(text);
            }
          },
          placeholder: tr("gallery.placeholder"),
          rows: 1,
          value: text
        }
      ),
      /* @__PURE__ */ jsx10(sdk.Button, { disabled: !text.trim(), onClick: () => submit(text), children: tr("gallery.make") })
    ] }),
    /* @__PURE__ */ jsx10("div", { className: "ae-ideas", children: IDEAS.map((id) => tr(`gallery.ideas.${id}`)).map((idea) => /* @__PURE__ */ jsx10("button", { className: "ae-idea", onClick: () => submit(idea), type: "button", children: idea }, idea)) }),
    agent === false ? /* @__PURE__ */ jsx10("div", { className: "ae-empty", children: tr("gallery.noAgent") }) : null
  ] });
}
function Gallery() {
  const tr = useT();
  const saved = sdk.useValue($saved);
  const committed = sdk.useValue($themeName);
  const painted = sdk.useValue($paintedName);
  const agent = sdk.useValue($agentHalf);
  const community = sdk.useValue($communityThemes);
  const catalog = sdk.useValue($catalog);
  const shown = painted || committed;
  const active = slugIn(catalog, shown) || shown;
  const mine = useMemo3(() => Object.values(saved).sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0)), [saved]);
  const onDelete = (record) => deleteSaved(record.slug);
  return /* @__PURE__ */ jsxs7("div", { className: "ae-page", children: [
    /* @__PURE__ */ jsx10(Styles, {}),
    /* @__PURE__ */ jsxs7("div", { className: "ae-wrap", children: [
      /* @__PURE__ */ jsxs7("div", { className: "ae-head", children: [
        /* @__PURE__ */ jsxs7("div", { children: [
          /* @__PURE__ */ jsx10("h1", { className: "ae-title", children: "Aether" }),
          /* @__PURE__ */ jsx10("p", { className: "ae-sub", children: tr("gallery.sub") })
        ] }),
        /* @__PURE__ */ jsxs7("div", { className: "ae-head-side", children: [
          /* @__PURE__ */ jsxs7("span", { className: "ae-status", children: [
            /* @__PURE__ */ jsx10("span", { className: "ae-dot", "data-on": agent ? "" : void 0 }),
            tr(agent ? "gallery.canPaint" : agent === false ? "gallery.presetsOnly" : "gallery.connecting")
          ] }),
          /* @__PURE__ */ jsxs7(sdk.Button, { "aria-label": tr("gallery.settingsAria"), onClick: openSettings, size: "sm", variant: "secondary", children: [
            /* @__PURE__ */ jsx10(sdk.Codicon, { name: "settings-gear" }),
            " ",
            tr("common.settings")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx10(Ask, {}),
      /* @__PURE__ */ jsxs7("section", { className: "ae-section", children: [
        /* @__PURE__ */ jsx10("div", { className: "ae-section-head", children: /* @__PURE__ */ jsx10("h2", { className: "ae-h2", children: tr("gallery.yours") }) }),
        mine.length ? /* @__PURE__ */ jsx10("div", { className: "ae-grid", children: mine.map((record) => /* @__PURE__ */ jsx10(ThemeCard, { active: active === record.slug, onDelete, record }, record.slug)) }) : /* @__PURE__ */ jsx10("div", { className: "ae-empty", children: tr("gallery.yoursEmpty") })
      ] }),
      community.length ? /* @__PURE__ */ jsxs7("section", { className: "ae-section", children: [
        /* @__PURE__ */ jsx10("div", { className: "ae-section-head", children: /* @__PURE__ */ jsx10("h2", { className: "ae-h2", children: tr("gallery.community") }) }),
        /* @__PURE__ */ jsx10("p", { className: "ae-note", children: tr("gallery.communityNote") }),
        /* @__PURE__ */ jsx10("div", { className: "ae-grid", children: community.map((entry) => /* @__PURE__ */ jsx10(CommunityCard, { active: active === entry.name, current: committed, entry }, entry.name)) })
      ] }) : null,
      /* @__PURE__ */ jsxs7("section", { className: "ae-section", children: [
        /* @__PURE__ */ jsx10("div", { className: "ae-section-head", children: /* @__PURE__ */ jsx10("h2", { className: "ae-h2", children: tr("gallery.winter") }) }),
        /* @__PURE__ */ jsx10("div", { className: "ae-grid", children: WINTER.map((record) => /* @__PURE__ */ jsx10(ThemeCard, { active: active === record.slug, record }, record.slug)) })
      ] }),
      /* @__PURE__ */ jsxs7("section", { className: "ae-section", children: [
        /* @__PURE__ */ jsx10("div", { className: "ae-section-head", children: /* @__PURE__ */ jsx10("h2", { className: "ae-h2", children: tr("gallery.presets") }) }),
        /* @__PURE__ */ jsx10("div", { className: "ae-grid", children: YEAR_ROUND.map((record) => /* @__PURE__ */ jsx10(ThemeCard, { active: active === record.slug, record }, record.slug)) })
      ] }),
      /* @__PURE__ */ jsxs7("div", { className: "ae-foot", children: [
        /* @__PURE__ */ jsx10(sdk.Button, { onClick: () => turnOff(), size: "sm", variant: "secondary", children: tr("gallery.turnOff") }),
        /* @__PURE__ */ jsx10(sdk.Button, { onClick: openSettings, size: "sm", variant: "ghost", children: tr("gallery.motionSettings") }),
        /* @__PURE__ */ jsx10("span", { children: tr("gallery.motionNote") })
      ] })
    ] })
  ] });
}

// desktop-src/ui/recolour.jsx
import { useEffect as useEffect6, useLayoutEffect as useLayoutEffect2, useRef as useRef6, useState as useState7 } from "react";
import { jsx as jsx11, jsxs as jsxs8 } from "react/jsx-runtime";
var SWATCHES = [
  { id: "mono", light: "#000000", dark: "#ffffff" },
  { id: "green", light: "#2ea043", dark: "#2ea043" },
  { id: "cyan", light: "#00d5ff", dark: "#00d5ff" },
  { id: "blue", light: "#0053fd", dark: "#0053fd" },
  { id: "violet", light: "#8a2be2", dark: "#8a2be2" },
  { id: "pink", light: "#e0218a", dark: "#e0218a" },
  { id: "red", light: "#ff073a", dark: "#ff073a" },
  { id: "orange", light: "#ff6a00", dark: "#ff6a00" }
];
var normalize = (value) => {
  if (sdk.normalizeHex) return sdk.normalizeHex(value) || null;
  const hex = String(value || "").trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : null;
};
var modeOf = (theme) => String(theme && theme.name || "").endsWith("-light") ? "light" : "dark";
var baseOf = (name) => String(name || "").replace(/-(light|dark)$/, "");
function swatchName(hex) {
  const found = SWATCHES.find((s) => s.light === hex || s.dark === hex);
  return found ? t(`recolour.swatches.${found.id}`) : hex;
}
function Recolour({ name, start }) {
  const tr = useT();
  const { theme, themeName, previewTheme, clearThemePreview } = sdk.useTheme();
  const list = sdk.useValue($themeList);
  const base = list.find((t2) => t2.name === name) || { name, label: name, description: "" };
  const [hex, setHex] = useState7(start);
  const [own, setOwn] = useState7(null);
  const [phase, setPhase] = useState7("idle");
  const previous = useRef6(themeName);
  const previewed = useRef6(false);
  const saved = useRef6(false);
  const mode = modeOf(theme);
  const painted = baseOf(theme && theme.name);
  const onBase = themeName === name;
  useEffect6(() => {
    if (themeName !== name) request(name);
    return () => {
      if (sdk.setAccentOverride) sdk.setAccentOverride(null);
      if (!saved.current && previous.current && previous.current !== name) request(previous.current);
    };
  }, []);
  useEffect6(() => {
    if (!own && theme && !theme.accentOf && painted === name) setOwn(normalize(theme.colors.primary));
  }, [own, theme, painted, name]);
  useEffect6(() => {
    if (!sdk.setAccentOverride || !onBase || phase !== "idle") return;
    sdk.setAccentOverride(hex && hex !== own ? hex : null);
  }, [hex, own, onBase, phase]);
  useLayoutEffect2(() => {
    if (phase !== "capture" || !theme || modeOf(theme) !== "light" || !theme.accentOf) return;
    const light = theme;
    if (previewed.current && clearThemePreview) clearThemePreview();
    setPhase("done");
    const { name: paintedName, label: _label, description: _description, colors, darkColors, ...rest } = light;
    const recolour = {
      ...rest,
      name: baseOf(paintedName),
      label: `${base.label} \xB7 ${swatchName(hex)}`,
      description: base.description || "",
      accentOf: name,
      colors,
      darkColors: darkColors || colors
    };
    if (sdk.setAccentOverride) sdk.setAccentOverride(null);
    saved.current = saveRecolour(recolour);
    closeRecolour();
  }, [phase, theme, hex, name, base.label, base.description, clearThemePreview]);
  const save = () => {
    if (!hex || hex === own || !onBase) return;
    previewed.current = mode !== "light";
    setPhase("capture");
    if (previewed.current && previewTheme) previewTheme(name, "light");
  };
  const cancel = () => closeRecolour();
  const pick = (value) => {
    const next = normalize(value);
    if (!next) return;
    setHex(next);
  };
  const dark = mode === "dark";
  const ready = Boolean(hex) && hex !== own && onBase && phase === "idle";
  return /* @__PURE__ */ jsxs8(
    sdk.DialogContent,
    {
      fitContent: true,
      onOpenAutoFocus: (event) => {
        event.preventDefault();
      },
      children: [
        /* @__PURE__ */ jsx11(Styles, {}),
        /* @__PURE__ */ jsxs8(sdk.DialogHeader, { children: [
          /* @__PURE__ */ jsxs8(sdk.DialogTitle, { className: "ae-rc-title", children: [
            tr("recolour.title", { name: base.label }),
            /* @__PURE__ */ jsx11("span", { className: "ae-rc-exp", title: tr("recolour.experimentalTitle"), children: tr("recolour.experimental") })
          ] }),
          /* @__PURE__ */ jsx11(sdk.DialogDescription, { children: tr("recolour.desc") })
        ] }),
        /* @__PURE__ */ jsxs8("div", { className: "ae-rc", children: [
          /* @__PURE__ */ jsx11("div", { "aria-label": tr("recolour.accents"), className: "ae-rc-swatches", role: "radiogroup", children: SWATCHES.map((s) => {
            const value = dark ? s.dark : s.light;
            const on = hex === value;
            const label = tr(`recolour.swatches.${s.id}`);
            return /* @__PURE__ */ jsx11(
              "button",
              {
                "aria-checked": on,
                "aria-label": label,
                className: "ae-rc-sw",
                "data-on": on ? "" : void 0,
                onClick: () => pick(value),
                role: "radio",
                style: { background: value },
                title: label,
                type: "button"
              },
              s.id
            );
          }) }),
          /* @__PURE__ */ jsxs8("div", { className: "ae-rc-custom", children: [
            /* @__PURE__ */ jsx11("span", { className: "ae-ed-legend", children: tr("recolour.any") }),
            /* @__PURE__ */ jsxs8(ColourButton, { className: "ae-rc-any", label: tr("recolour.chooseAny"), onChange: pick, value: hex || own || "#ffffff", children: [
              /* @__PURE__ */ jsx11("span", { className: "ae-rc-any-sw", style: { backgroundColor: hex || own || "#ffffff" } }),
              /* @__PURE__ */ jsx11("span", { className: "ae-rc-any-hex", children: hex || own || "#rrggbb" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs8("div", { className: "ae-rc-sample", "aria-hidden": true, children: [
            /* @__PURE__ */ jsx11("span", { className: "ae-rc-btn", children: tr("recolour.button") }),
            /* @__PURE__ */ jsx11("span", { className: "ae-rc-link", children: tr("recolour.link") }),
            /* @__PURE__ */ jsx11("span", { className: "ae-on", children: tr("common.on") })
          ] }),
          /* @__PURE__ */ jsx11("div", { className: "ae-ed-note", "data-tone": "quiet", children: hex && hex === own ? tr("recolour.own", { name: base.label }) : hex ? tr("recolour.showing", { name: base.label, colour: swatchName(hex) }) : tr("recolour.pickToSee", { name: base.label }) })
        ] }),
        /* @__PURE__ */ jsxs8(sdk.DialogFooter, { children: [
          /* @__PURE__ */ jsx11(sdk.Button, { onClick: cancel, variant: "secondary", children: tr("common.cancel") }),
          /* @__PURE__ */ jsx11(sdk.Button, { disabled: !ready, onClick: save, children: tr("recolour.save") })
        ] })
      ]
    }
  );
}
function RecolourHost() {
  const target = sdk.useValue($recolouring);
  if (!sdk.Dialog || !sdk.DialogContent || !sdk.setAccentOverride) return null;
  return /* @__PURE__ */ jsx11(sdk.Dialog, { onOpenChange: (open) => open ? null : closeRecolour(), open: Boolean(target), children: target ? /* @__PURE__ */ jsx11(Recolour, { name: target.name, start: target.hex }, `${target.name}:${target.hex || ""}`) : null });
}

// desktop-src/plugin.jsx
import { Fragment as Fragment2, jsx as jsx12, jsxs as jsxs9 } from "react/jsx-runtime";
var ROUTE = "/aether";
var baseName = (name) => String(name || "").replace(/-(light|dark)$/, "");
function BackdropHost() {
  const { theme, themeName, availableThemes } = sdk.useTheme();
  const active = sdk.useValue($active);
  const settings = sdk.useValue($settings);
  const painted = baseName(theme && theme.name);
  useEffect7(() => {
    $themeName.set(themeName);
  }, [themeName]);
  useEffect7(() => {
    $paintedName.set(painted);
  }, [painted]);
  useEffect7(() => {
    if (Array.isArray(availableThemes)) $themeList.set(availableThemes);
  }, [availableThemes]);
  useEffect7(() => {
    if (theme && !(sdk.$accentOverride && sdk.$accentOverride.get())) refreshFromBase(theme, painted);
  }, [theme, painted]);
  useEffect7(() => {
    if (theme && painted) rememberColours(painted, theme.colors);
  }, [theme, painted]);
  useEffect7(() => {
    if (active) backdrop.show(active, settings);
    else backdrop.hide();
  }, [active, settings]);
  return /* @__PURE__ */ jsxs9(Fragment2, { children: [
    /* @__PURE__ */ jsx12(EditorHost, {}),
    /* @__PURE__ */ jsx12(RecolourHost, {})
  ] });
}
function AppearanceCard() {
  const tr = useT();
  const active = sdk.useValue($active);
  const picks = PRESETS.slice(0, 4);
  return /* @__PURE__ */ jsxs9("div", { style: { display: "flex", flexDirection: "column", gap: 10, padding: "12px 0" }, children: [
    /* @__PURE__ */ jsx12(Styles, {}),
    /* @__PURE__ */ jsxs9("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }, children: [
      /* @__PURE__ */ jsxs9("div", { children: [
        /* @__PURE__ */ jsx12("div", { style: { fontWeight: 600, fontSize: "0.875rem" }, children: tr("appearance.title") }),
        /* @__PURE__ */ jsxs9("div", { style: { fontSize: "0.75rem", color: "var(--ui-text-secondary)" }, children: [
          active ? `${tr("appearance.isOn", { name: active.label })} ` : "",
          tr("appearance.desc")
        ] })
      ] }),
      /* @__PURE__ */ jsx12(sdk.Button, { onClick: () => sdk.host.navigate(ROUTE), size: "sm", variant: "secondary", children: tr("appearance.open") })
    ] }),
    /* @__PURE__ */ jsx12("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }, children: picks.map((record) => /* @__PURE__ */ jsxs9(
      "button",
      {
        className: "ae-card",
        "data-active": active && active.slug === record.slug ? "" : void 0,
        onClick: () => applyRecord(record, { origin: "user" }),
        title: record.label,
        type: "button",
        children: [
          /* @__PURE__ */ jsx12(ScenePreview, { mock: false, record }),
          /* @__PURE__ */ jsx12("div", { className: "ae-card-body", children: /* @__PURE__ */ jsx12("div", { className: "ae-card-title", children: record.label }) })
        ]
      },
      record.slug
    )) }),
    active ? /* @__PURE__ */ jsxs9("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
      /* @__PURE__ */ jsx12("span", { style: { fontSize: "0.75rem", color: "var(--ui-text-tertiary)" }, children: tr("appearance.motion") }),
      /* @__PURE__ */ jsx12(MotionControl, { compact: true })
    ] }) : null
  ] });
}
function paletteCommands() {
  const commands = [
    { id: "aether.gallery", label: t("palette.gallery"), keywords: ["theme", "background", "wallpaper", "backdrop"], run: () => sdk.host.navigate(ROUTE) },
    { id: "aether.off", label: t("palette.off"), keywords: ["theme", "background"], run: () => turnOff() },
    {
      id: "aether.motion",
      label: t("palette.motion"),
      keywords: ["animation", "pause", "reduce"],
      run: () => {
        const order = ["full", "calm", "still"];
        const next = order[(order.indexOf($settings.get().motion) + 1) % order.length];
        updateSettings({ motion: next });
        sdk.host.notify({ kind: "info", title: "Aether", message: t("notice.motion", { mode: t(`settings.motion.${next}`) }), durationMs: 2500 });
      }
    },
    {
      id: "aether.schedule",
      label: t("palette.schedule"),
      keywords: ["time", "day", "night", "morning", "evening", "auto", "switch"],
      run: () => {
        setSchedule({ on: true });
        openSettings();
      }
    },
    {
      id: "aether.schedule-resume",
      label: t("palette.resume"),
      keywords: ["time", "schedule", "resume"],
      run: () => resumeSchedule()
    },
    {
      id: "aether.describe",
      label: t("palette.describe"),
      keywords: ["make", "create", "theme", "ask"],
      run: () => sdk.host.composer.setDraft && sdk.host.composer.setDraft(null, t("prompt.draft"))
    }
  ];
  return commands.map((data) => ({ id: data.id, area: sdk.PALETTE_AREA, data }));
}
var plugin_default = {
  id: "aether",
  name: "Aether",
  register(ctx) {
    bindI18n(ctx);
    bindStorage(ctx.storage);
    bindSync(ctx);
    backdrop.attach(ctx);
    ctx.onDispose(() => backdrop.hide());
    registerThemes($catalog.get());
    const unCatalog = $catalog.subscribe((catalog) => registerThemes(catalog));
    ctx.onDispose(unCatalog);
    ctx.register({ id: "backdrop-host", area: sdk.TITLEBAR_AREAS.center, render: () => /* @__PURE__ */ jsx12(BackdropHost, {}) });
    ctx.register({ id: "page", area: sdk.ROUTES_AREA, data: { path: ROUTE }, render: () => /* @__PURE__ */ jsx12(Gallery, {}) });
    if (typeof sdk.SIDEBAR_NAV_AREA === "string") {
      ctx.register({ id: "nav", area: sdk.SIDEBAR_NAV_AREA, data: { codicon: "paintcan", label: "Aether", path: ROUTE } });
    }
    let unPalette = ctx.registerMany(paletteCommands());
    ctx.onDispose(onLocaleChange(() => {
      if (typeof unPalette === "function") unPalette();
      unPalette = ctx.registerMany(paletteCommands());
    }));
    ctx.register({ id: "chip", area: sdk.STATUSBAR_AREAS.right, order: 140, render: () => /* @__PURE__ */ jsx12(StatusChip, {}) });
    if (sdk.COMPOSER_AREAS && sdk.COMPOSER_AREAS.top) {
      ctx.register({ id: "ledge", area: sdk.COMPOSER_AREAS.top, render: () => /* @__PURE__ */ jsx12(ComposerLedge, {}) });
    }
    if (sdk.APPEARANCE_AREAS && sdk.APPEARANCE_AREAS.extra) {
      ctx.register({ id: "appearance", area: sdk.APPEARANCE_AREAS.extra, render: () => /* @__PURE__ */ jsx12(AppearanceCard, {}) });
    }
    if (typeof sdk.TRANSCRIPT_DIRECTIVE_AREA === "string") {
      ctx.register({
        id: "theme-card",
        area: sdk.TRANSCRIPT_DIRECTIVE_AREA,
        data: { name: "aether-theme", render: (props) => /* @__PURE__ */ jsx12(ThemeCardDirective, { ...props }) }
      });
    }
    if (ctx.registerSettingsPage) {
      ctx.registerSettingsPage({ id: "settings", title: "Aether", icon: "sparkle", render: () => /* @__PURE__ */ jsx12(SettingsPage, {}) });
    }
    wireSync(ctx);
    wireCommunity(ctx);
    wireLife(ctx, sdk);
    wireSchedule(ctx, sdk);
    sync();
  }
};
export {
  plugin_default as default
};
